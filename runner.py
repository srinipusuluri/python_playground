"""Python Playground runner. Runs student code inside Pyodide (in a Web Worker) and reports back.

Public entry point: run_code(code, stdin_text, trace, check) -> JSON string.
The host must define a global function  _emit(kind, text)  (kind is "out" or "err").
"""
import sys, io, json, math, builtins, types, difflib, traceback, re

FILENAME = "<playground>"
MAX_STEPS = 700
MAX_OUT = 200_000


class _Stop(BaseException):
    """Raised inside the tracer to stop a program that ran too many steps."""


# ----------------------------------------------------------------------------------------------
# output / input plumbing
# ----------------------------------------------------------------------------------------------
class _Out:
    def __init__(self, kind, sink):
        self.kind, self.sink, self.total = kind, sink, 0
    encoding = "utf-8"
    def write(self, s):
        if not isinstance(s, str):
            s = str(s)
        self.total += len(s)
        if self.total > MAX_OUT:
            if self.total - len(s) <= MAX_OUT:
                _emit(self.kind, "\n... output cut off (too long) ...\n")
            return len(s)
        self.sink.append(s)
        _emit(self.kind, s)
        return len(s)
    def flush(self): pass
    def isatty(self): return False


class _OutOfInput(Exception):
    pass


def _make_input(lines, sink):
    queue = list(lines)
    def fake_input(prompt=""):
        prompt = str(prompt)
        if prompt:
            sys.stdout.write(prompt)
        if not queue:
            raise EOFError("input() was called but there are no more answers in the 'Program input' box. Type one answer per line.")
        v = queue.pop(0)
        sys.stdout.write(v + "\n")
        return v
    return fake_input


# ----------------------------------------------------------------------------------------------
# friendly error explanations
# ----------------------------------------------------------------------------------------------
def _close(name, pool):
    m = difflib.get_close_matches(name, [p for p in pool if not p.startswith("__")], n=1, cutoff=0.6)
    return m[0] if m else None


def explain(exc, ns, code):
    t = type(exc).__name__
    msg = str(exc)
    if isinstance(exc, SyntaxError):
        base = "Python could not understand the way this line is written (a syntax error)."
        low = (exc.msg or "").lower()
        if "expected ':'" in low or "':' expected" in low:
            return "A line that starts if / elif / else / for / while / def / class must end with a colon ':'."
        if "was never closed" in low or "unexpected eof" in low:
            return "A bracket or quote was opened but never closed. Count your ( ) [ ] { } and quote marks."
        if "unterminated string" in low or "unterminated f-string" in low:
            return "A string started with a quote mark but never ended. Check both ends of the text."
        if "unexpected indent" in low or "expected an indented block" in low or isinstance(exc, IndentationError):
            return "Indentation (the spaces at the start of a line) is wrong. Lines inside if/for/def must be indented by the same amount, usually 4 spaces."
        if "invalid syntax. maybe you meant '==' or ':=' instead of '='" in low or "cannot assign" in low:
            return "Use == to compare two values. A single = stores a value in a variable."
        if "perhaps you forgot a comma" in low:
            return "Items in a list or a function call are separated by commas. One may be missing."
        return base + " Look at the arrow under the line and the line just before it."
    if isinstance(exc, NameError):
        m = re.search(r"name '(\w+)'", msg)
        name = m.group(1) if m else ""
        pool = list(ns.keys()) + dir(builtins)
        sug = _close(name, pool) if name else None
        s = f"Python does not know the name '{name}'. Did you create it before using it, and spell it exactly the same (capital letters matter)?"
        if sug:
            s += f" Maybe you meant '{sug}'."
        return s
    if isinstance(exc, ZeroDivisionError):
        return "You divided by zero, which is impossible. Check the number on the right of / or // or %."
    if isinstance(exc, IndexError):
        return "You asked for a position that does not exist. Lists start at 0, so a list with 3 items has positions 0, 1, 2."
    if isinstance(exc, KeyError):
        return f"That key {msg} is not in the dictionary. Check the spelling, or test with  if key in my_dict:  first."
    if isinstance(exc, ModuleNotFoundError):
        return "Python could not find that module. Check the spelling. (This playground has the standard library, but not extras like numpy or pandas.)"
    if isinstance(exc, AttributeError):
        return "That object does not have that attribute or method. Check the spelling, and check what type the value really is with type(x)."
    if isinstance(exc, FileNotFoundError):
        return "Python could not find that file. In this playground, files only exist after your program creates them with open(name, 'w')."
    if isinstance(exc, RecursionError):
        return "A function kept calling itself and never stopped. Every recursive function needs a base case that returns without calling itself."
    if isinstance(exc, EOFError):
        return "The program asked for input, but there was no answer left. Add one answer per line in the 'Program input' box."
    if isinstance(exc, TypeError):
        if "unsupported operand" in msg or "can only concatenate" in msg or "must be str" in msg:
            return "You mixed types that do not go together, like a number and text. Convert with int(), float() or str() first."
        if "positional argument" in msg:
            return "The function was called with the wrong number of arguments. Check how many values the function expects."
        if "not subscriptable" in msg or "not callable" in msg:
            return "You used [] or () on something that does not support it. Check the name: you may have reused it for a different kind of value."
        if "not iterable" in msg:
            return "A for loop needs something it can go through, like a list, string or range(). A single number is not iterable: try range(n)."
        return "A value was the wrong type for this operation. Print the values with type() to see what they really are."
    if isinstance(exc, ValueError):
        if "invalid literal" in msg:
            return "That text cannot be turned into a number. int('12') works but int('twelve') or int('3.5') does not."
        return "The type was right but the value was not acceptable for this operation."
    if isinstance(exc, AssertionError):
        return "An assert statement said something that should be true was false."
    if isinstance(exc, UnboundLocalError):
        return "A variable was used inside a function before it was given a value there."
    return ""


# ----------------------------------------------------------------------------------------------
# turtle-style drawing (records shapes; the page draws them)
# ----------------------------------------------------------------------------------------------
class _Scene:
    def __init__(self):
        self.items, self.bg, self.turtles = [], None, []
SCENE = _Scene()


class Turtle:
    def __init__(self):
        self._x = self._y = 0.0
        self._h = 0.0
        self._down = True
        self._pc, self._fc = "black", "black"
        self._w = 2
        self._fill = None
        self._vis = True
        SCENE.turtles.append(self)
    # movement
    def forward(self, d):
        r = math.radians(self._h)
        self.goto(self._x + d * math.cos(r), self._y + d * math.sin(r))
    fd = forward
    def backward(self, d): self.forward(-d)
    bk = back = backward
    def left(self, a): self._h = (self._h + a) % 360
    lt = left
    def right(self, a): self._h = (self._h - a) % 360
    rt = right
    def goto(self, x, y=None):
        if y is None: x, y = x
        if self._down:
            SCENE.items.append({"t": "line", "x1": self._x, "y1": self._y, "x2": x, "y2": y, "c": self._pc, "w": self._w})
        self._x, self._y = float(x), float(y)
        if self._fill is not None: self._fill.append((self._x, self._y))
    setpos = setposition = goto
    def setx(self, x): self.goto(x, self._y)
    def sety(self, y): self.goto(self._x, y)
    def setheading(self, a): self._h = a % 360
    seth = setheading
    def home(self): self.goto(0, 0); self._h = 0.0
    def circle(self, radius, extent=360, steps=None):
        frac = abs(extent) / 360
        if steps is None:
            steps = 1 + int(min(11 + abs(radius) / 6.0, 59.0) * frac)
        w = 1.0 * extent / steps
        w2 = 0.5 * w
        l = 2.0 * radius * math.sin(math.radians(w2))
        if radius < 0: l, w, w2 = -l, -w, -w2
        self.left(w2)
        for _ in range(steps):
            self.forward(l); self.left(w)
        self._h = (self._h - w2) % 360
    # pen
    def penup(self): self._down = False
    pu = up = penup
    def pendown(self): self._down = True
    pd = down = pendown
    def isdown(self): return self._down
    def pensize(self, w=None):
        if w is None: return self._w
        self._w = w
    width = pensize
    def pencolor(self, *c):
        if not c: return self._pc
        self._pc = c[0] if len(c) == 1 else "rgb(%d,%d,%d)" % tuple(int(v * 255) if v <= 1 else int(v) for v in c)
    def fillcolor(self, *c):
        if not c: return self._fc
        self._fc = c[0] if len(c) == 1 else "rgb(%d,%d,%d)" % tuple(int(v * 255) if v <= 1 else int(v) for v in c)
    def color(self, *c):
        if not c: return self._pc, self._fc
        if len(c) == 2: self._pc, self._fc = c
        elif len(c) == 1: self._pc = self._fc = c[0]
        else: self.pencolor(*c); self._fc = self._pc
    def begin_fill(self): self._fill = [(self._x, self._y)]
    def end_fill(self):
        if self._fill and len(self._fill) > 2:
            SCENE.items.append({"t": "poly", "pts": self._fill, "c": self._fc})
        self._fill = None
    def dot(self, size=None, color=None):
        SCENE.items.append({"t": "dot", "x": self._x, "y": self._y, "r": max(1, (size or max(self._w + 4, self._w * 2))) / 2, "c": color or self._pc})
    def write(self, text, move=False, align="left", font=("Arial", 14, "normal")):
        SCENE.items.append({"t": "text", "x": self._x, "y": self._y, "s": str(text), "c": self._pc, "size": font[1] if len(font) > 1 else 14, "align": align})
    def stamp(self): SCENE.items.append({"t": "stamp", "x": self._x, "y": self._y, "h": self._h, "c": self._fc})
    def hideturtle(self): self._vis = False
    ht = hideturtle
    def showturtle(self): self._vis = True
    st = showturtle
    def speed(self, s=None): return 3
    def xcor(self): return self._x
    def ycor(self): return self._y
    def position(self): return (self._x, self._y)
    pos = position
    def heading(self): return self._h
    def distance(self, x, y=None):
        if y is None: x, y = x
        return math.hypot(x - self._x, y - self._y)
    def towards(self, x, y=None):
        if y is None: x, y = x
        return math.degrees(math.atan2(y - self._y, x - self._x)) % 360
    def clear(self): SCENE.items.clear()
    def reset(self): SCENE.items.clear(); self._x = self._y = 0.0; self._h = 0.0; self._down = True; self._pc = self._fc = "black"; self._w = 2
    def shape(self, *a): pass
    def shapesize(self, *a): pass
    def tracer(self, *a): pass
    def update(self): pass
    def done(self): pass


class _Screen:
    def bgcolor(self, c=None): SCENE.bg = c
    def title(self, t=None): pass
    def setup(self, *a, **k): pass
    def tracer(self, *a): pass
    def update(self): pass
    def delay(self, *a): pass
    def exitonclick(self): pass
    def mainloop(self): pass
    def listen(self): pass
    def colormode(self, *a): pass
    def window_width(self): return 500
    def window_height(self): return 500


def _build_turtle_module():
    m = types.ModuleType("turtle")
    t0 = {"t": None}
    def default():
        if t0["t"] is None: t0["t"] = Turtle()
        return t0["t"]
    names = ("forward fd backward back bk left lt right rt goto setpos setposition setx sety setheading seth home circle penup pu up pendown pd down isdown "
             "pensize width pencolor fillcolor color begin_fill end_fill dot write stamp hideturtle ht showturtle st speed xcor ycor position pos heading distance "
             "towards clear reset shape shapesize tracer update done").split()
    for n in names:
        def mk(n):
            def f(*a, **k): return getattr(default(), n)(*a, **k)
            f.__name__ = n
            return f
        setattr(m, n, mk(n))
    m.Turtle = Turtle
    m.Screen = lambda: _Screen()
    m.bgcolor = lambda c=None: _Screen().bgcolor(c)
    m.title = lambda t=None: None
    m.setup = lambda *a, **k: None
    m.exitonclick = m.mainloop = m.listen = m.delay = m.colormode = lambda *a, **k: None
    m._reset_default = lambda: t0.update(t=None)
    return m


# ----------------------------------------------------------------------------------------------
# tiny chart module (bar / line / scatter / hist) rendered by the page
# ----------------------------------------------------------------------------------------------
class _Charts:
    def __init__(self):
        self.done, self.cur = [], self._new()
    def _new(self): return {"series": [], "title": "", "xlabel": "", "ylabel": ""}
    def _num(self, v): return [float(x) for x in v]
    def bar(self, labels, values, label=None, color=None):
        self.cur["series"].append({"k": "bar", "labels": [str(l) for l in labels], "y": self._num(values), "label": label, "color": color})
    def line(self, xs, ys=None, label=None, color=None):
        if ys is None: xs, ys = list(range(len(xs))), xs
        self.cur["series"].append({"k": "line", "x": self._num(xs), "y": self._num(ys), "label": label, "color": color})
    plot = line
    def scatter(self, xs, ys, label=None, color=None):
        self.cur["series"].append({"k": "scatter", "x": self._num(xs), "y": self._num(ys), "label": label, "color": color})
    def hist(self, values, bins=10, label=None, color=None):
        vals = self._num(values)
        lo, hi = min(vals), max(vals)
        if hi == lo: hi = lo + 1
        w = (hi - lo) / bins
        counts = [0] * bins
        for v in vals:
            counts[min(int((v - lo) / w), bins - 1)] += 1
        labs = ["%g" % round(lo + i * w, 2) for i in range(bins)]
        self.cur["series"].append({"k": "bar", "labels": labs, "y": [float(c) for c in counts], "label": label, "color": color, "hist": True})
    def title(self, t): self.cur["title"] = str(t)
    def xlabel(self, t): self.cur["xlabel"] = str(t)
    def ylabel(self, t): self.cur["ylabel"] = str(t)
    def show(self, title=None, xlabel=None, ylabel=None):
        if title: self.cur["title"] = str(title)
        if xlabel: self.cur["xlabel"] = str(xlabel)
        if ylabel: self.cur["ylabel"] = str(ylabel)
        if self.cur["series"]: self.done.append(self.cur)
        self.cur = self._new()
    def _flush(self):
        if self.cur["series"]: self.show()
        return self.done


def _build_chart_module(ch):
    m = types.ModuleType("chart")
    for n in ("bar", "line", "plot", "scatter", "hist", "title", "xlabel", "ylabel", "show"):
        setattr(m, n, getattr(ch, n))
    return m


# ----------------------------------------------------------------------------------------------
# value display
# ----------------------------------------------------------------------------------------------
def _short(v, n=60):
    try:
        s = repr(v)
    except Exception:
        s = "<%s>" % type(v).__name__
    return s if len(s) <= n else s[: n - 1] + "…"


def _kind(v):
    if isinstance(v, types.ModuleType): return "module"
    if isinstance(v, type): return "class"
    if callable(v) and not hasattr(v, "__dict__") and not isinstance(v, (list, dict)): return "function"
    if isinstance(v, types.FunctionType): return "function"
    return type(v).__name__


def _vars_of(ns, include_callables=True):
    out = []
    for k, v in list(ns.items()):
        if k.startswith("__"): continue
        kd = _kind(v)
        if not include_callables and kd in ("module", "class", "function"): continue
        out.append({"n": k, "ty": kd, "v": "" if kd in ("module", "function") else _short(v)})
        if len(out) >= 60: break
    return out


# ----------------------------------------------------------------------------------------------
# main entry
# ----------------------------------------------------------------------------------------------
class _Check(Exception):
    pass


def _fail(msg): raise _Check(msg)


def _expect(cond, msg="That is not quite right yet."):
    if not cond: raise _Check(msg)


def _call(fn, *a, **k):
    try:
        return fn(*a, **k)
    except _Check:
        raise
    except BaseException as e:
        argtxt = ", ".join([repr(x) for x in a] + ["%s=%r" % kv for kv in k.items()])
        raise _Check("Calling %s(%s) crashed with %s: %s" % (getattr(fn, "__name__", "function"), argtxt, type(e).__name__, e))


def _user_frames(tb):
    fr = []
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == FILENAME:
            fr.append((tb.tb_lineno, tb.tb_frame.f_code.co_name))
        tb = tb.tb_next
    return fr


def run_code(code, stdin_text="", trace=False, check=None):
    sink = []
    sys_stdout, sys_stderr = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = _Out("out", sink), _Out("err", [])
    saved_input = builtins.input
    lines = stdin_text.split("\n") if stdin_text else []
    builtins.input = _make_input(lines, sink)
    SCENE.items, SCENE.bg, SCENE.turtles = [], None, []
    charts = _Charts()
    tmod, cmod = _build_turtle_module(), _build_chart_module(charts)
    saved_mods = {k: sys.modules.get(k) for k in ("turtle", "chart")}
    sys.modules["turtle"], sys.modules["chart"] = tmod, cmod
    ns = {"__name__": "__main__", "__builtins__": builtins}
    res = {"ok": True, "error": None, "vars": [], "draw": None, "charts": [], "steps": None, "truncated": False, "check": None}
    steps = []
    state = {"n": 0}

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILENAME:
            return None
        if event == "line" or (event == "return" and frame.f_code.co_name != "<module>"):
            state["n"] += 1
            if state["n"] > MAX_STEPS:
                res["truncated"] = True
                raise _Stop()
            stack, f = [], frame
            while f is not None:
                if f.f_code.co_filename == FILENAME:
                    loc = f.f_globals if f.f_code.co_name == "<module>" else f.f_locals
                    vs = [{"n": k, "ty": _kind(v), "v": _short(v, 44)} for k, v in list(loc.items())
                          if not k.startswith("__") and _kind(v) not in ("module", "class", "function")][:14]
                    stack.append({"f": f.f_code.co_name, "vars": vs})
                f = f.f_back
            stack.reverse()
            steps.append({"line": frame.f_lineno, "ev": event, "ret": _short(arg, 40) if event == "return" and frame.f_code.co_name != "<module>" else None,
                          "stack": stack, "out": sum(len(s) for s in sink)})
        return tracer

    try:
        try:
            src = compile(code, FILENAME, "exec")
            if trace:
                sys.settrace(tracer)
            try:
                exec(src, ns)
            finally:
                if trace: sys.settrace(None)
        except _Stop:
            pass
        except SystemExit:
            pass
    except BaseException as exc:
        res["ok"] = False
        if isinstance(exc, SyntaxError):
            ln = exc.lineno or 1
            e = {"type": type(exc).__name__, "msg": exc.msg or str(exc), "line": ln, "frames": [], "col": exc.offset}
        else:
            fr = _user_frames(exc.__traceback__)
            ln = fr[-1][0] if fr else None
            e = {"type": type(exc).__name__, "msg": str(exc), "line": ln, "frames": fr, "col": None}
        e["hint"] = explain(exc, ns, code)
        srclines = code.split("\n")
        e["src"] = srclines[e["line"] - 1] if e["line"] and 0 < e["line"] <= len(srclines) else ""
        res["error"] = e
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = sys_stdout, sys_stderr
        builtins.input = saved_input
        for k, v in saved_mods.items():
            if v is None: sys.modules.pop(k, None)
            else: sys.modules[k] = v

    out_text = "".join(sink)
    res["vars"] = _vars_of(ns)
    if SCENE.items or SCENE.turtles:
        vis = [{"x": round(t._x, 3), "y": round(t._y, 3), "h": round(t._h, 3), "c": t._fc} for t in SCENE.turtles if t._vis]
        res["draw"] = {"items": SCENE.items[:20000], "bg": SCENE.bg, "turtles": vis}
    res["charts"] = charts._flush()
    if trace:
        res["steps"] = steps
        res["out"] = out_text
    if check is not None and res["ok"]:
        cns = dict(ns)
        cns.update({"out": out_text, "source": code, "fail": _fail, "expect": _expect, "call": _call, "scene": SCENE.items, "figs": res["charts"]})
        try:
            exec(compile(check, "<check>", "exec"), cns)
            res["check"] = {"passed": True, "msg": ""}
        except _Check as c:
            res["check"] = {"passed": False, "msg": str(c)}
        except BaseException as exc:
            res["check"] = {"passed": False, "msg": "The checker could not run your code: %s: %s" % (type(exc).__name__, exc)}
    return json.dumps(res, default=str)

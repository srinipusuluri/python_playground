import glob, os, sys
src = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
rd = lambda p: open(os.path.join(src, p), encoding="utf-8").read()
css = rd("base.css") + "\n" + rd("extra.css")
data = rd("data.js")
lessons = "\n".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(src, "lessons", "*.js"))))
js = rd("prelude.js") + "\n/* LESSONS:BEGIN */\n" + lessons + "\n" + data + "\n/* LESSONS:END */\n" + rd("app.js")
assert "</script" not in js.lower(), "script terminator in JS"
html = rd("shell.html").replace("/*CSS*/", css).replace("/*JS*/", js)
open(out, "w", encoding="utf-8").write(html)
print("wrote", out, len(html))

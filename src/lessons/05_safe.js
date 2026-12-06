Lessons.add({
  id: 'errors', cat: 'safe', title: 'Handling errors', sub: 'try, except and raising your own', tags: 'try except error exception ValueError raise finally',
  idea: R`<p>When something goes wrong Python raises an <b>exception</b> and stops. With <span class="mono">try / except</span> you catch the problem and carry on with a friendly message.</p>`,
  analogy: R`<p>A safety net under a trapeze artist. If the move fails, the net catches them and the show goes on.</p>`,
  steps: [R`Put risky code in <span class="mono">try:</span>`, R`Catch a specific type in <span class="mono">except ValueError:</span>`, R`Handle it (message, default, retry)`, R`Use <span class="mono">raise</span> to signal your own errors`],
  remember: ['try: ... except ValueError: ...', R`<p>Catch the <b>specific</b> exception you expect, not a bare <span class="mono">except:</span>, or you hide real bugs.</p>`],
  cells: [
    { title: 'Safe number reading', stdin: 'abc\n12', code: R`def read_int(prompt):
    while True:
        text = input(prompt)
        try:
            return int(text)
        except ValueError:
            print(repr(text), "is not a whole number, try again")

n = read_int("Number? ")
print("Doubled:", n * 2)` },
    { title: 'Raising errors', code: R`def sqrt_positive(x):
    if x < 0:
        raise ValueError("x must not be negative")
    return x ** 0.5

try:
    print(sqrt_positive(16))
    print(sqrt_positive(-4))
except ValueError as e:
    print("Caught:", e)
finally:
    print("done")` }
  ],
  challenge: { prompt: R`<p>Write <span class="mono">safe_div(a, b)</span> that returns <span class="mono">a / b</span>, or <b>None</b> if b is zero. Use try/except.</p>`, starter: R`def safe_div(a, b):
    pass
`, check: R`expect(callable(safe_div), "Define safe_div(a, b).")
expect(call(safe_div, 10, 4) == 2.5, "safe_div(10, 4) should be 2.5")
expect(call(safe_div, 1, 0) is None, "safe_div(1, 0) should be None")
expect("try" in source and "except" in source, "Use try and except.")`, solution: R`def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None`, hint: R`Put a / b inside try and catch ZeroDivisionError.` },
  use: R`Reading user input, files and networks, where things regularly go wrong.`,
  good: ['Catch specific exceptions', 'Keep the try block small'], watch: ['A bare except hides bugs', 'Do not silently pass on errors you do not understand'],
  quiz: [['Which catches a bad int("x")?', ['except ValueError', 'except KeyError', 'except IndexError', 'except NameError'], 0, 'int of bad text raises ValueError.'], ['finally runs?', ['Only on error', 'Only on success', 'Always', 'Never'], 2, 'Always.'], ['raise does what?', ['Ignores errors', 'Signals an error', 'Prints', 'Retries'], 1, 'It creates an exception.']]
});

Lessons.add({
  id: 'files', cat: 'safe', title: 'Files', sub: 'Read and write text with open()', tags: 'file open read write with csv',
  idea: R`<p><span class="mono">open(name, "w")</span> writes a file, <span class="mono">"r"</span> reads it. Always use <span class="mono">with</span>, which closes the file for you even if something goes wrong.</p><p>In this playground files live in memory for the current run only, but the code is exactly what you use on a real computer.</p>`,
  analogy: R`<p>Opening a notebook: open, write or read, and close it again. <span class="mono">with</span> is a helper that always closes it for you.</p>`,
  steps: [R`<span class="mono">with open("f.txt", "w") as f:</span>`, R`<span class="mono">f.write("text\n")</span>`, R`Read back: <span class="mono">f.read()</span> or loop over lines`, R`The file closes at the end of with`],
  remember: ['with open(path, mode) as f:', R`<p>Modes: <span class="mono">"r"</span> read, <span class="mono">"w"</span> overwrite, <span class="mono">"a"</span> append.</p>`],
  cells: [
    { title: 'Write then read', code: R`with open("notes.txt", "w") as f:
    f.write("apples\n")
    f.write("bananas\n")
    f.write("cherries\n")

with open("notes.txt") as f:
    for line in f:
        print(line.strip().upper())` },
    { title: 'A tiny CSV', code: R`rows = ["name,score", "Ana,90", "Bo,72", "Cy,85"]
with open("scores.csv", "w") as f:
    f.write("\n".join(rows))

total = 0
with open("scores.csv") as f:
    next(f)               # skip the header
    for line in f:
        name, score = line.strip().split(",")
        total += int(score)
        print(name, score)
print("Average:", total / 3)` }
  ],
  challenge: { prompt: R`<p>Write the numbers 1 to 5, one per line, into <span class="mono">nums.txt</span>. Then read the file back and set <span class="mono">total</span> to their sum (15).</p>`, starter: R`# write nums.txt, then read it back
total = 0
`, check: R`expect(total == 15, "total should be 15, but it is " + repr(total))
expect(open("nums.txt").read().split() == ["1","2","3","4","5"], "nums.txt should contain 1 to 5, one per line.")`, solution: R`with open("nums.txt", "w") as f:
    for n in range(1, 6):
        f.write(str(n) + "\n")
total = 0
with open("nums.txt") as f:
    for line in f:
        total += int(line)`, hint: R`f.write needs a string: str(n) + "\n". When reading, int(line) works even with the trailing newline.` },
  use: R`Saving results, loading data, logs, configs.`,
  good: ['Always use with', 'Strip newlines from each line'], watch: ['"w" erases an existing file', 'f.write only takes strings'],
  quiz: [['Which mode overwrites?', ['r', 'w', 'a', 'x'], 1, '"w" starts a fresh file.'], ['Why use with?', ['Speed', 'It closes the file for you', 'Colours', 'Required'], 1, 'Automatic closing.'], ['f.write(5) works?', ['Yes', 'No, needs a string', 'Only in "a"', 'Sometimes'], 1, 'Convert with str().']]
});

Lessons.add({
  id: 'json', cat: 'safe', title: 'JSON data', sub: 'The format the web speaks', tags: 'json dumps loads dict list api',
  idea: R`<p><b>JSON</b> is text that looks like Python dicts and lists. It is how web services and apps exchange data. The <span class="mono">json</span> module converts between JSON text and Python values.</p>`,
  analogy: R`<p>JSON is a shipping box: you pack your data flat (<span class="mono">dumps</span>), post it, and the receiver unpacks it (<span class="mono">loads</span>).</p>`,
  steps: [R`<span class="mono">import json</span>`, R`<span class="mono">json.dumps(obj)</span> makes text`, R`<span class="mono">json.loads(text)</span> makes Python values`, R`Navigate with <span class="mono">data["key"][0]</span>`],
  remember: ['json.dumps(x, indent=2)', R`<p>JSON keys are always strings. <span class="mono">True</span> becomes <span class="mono">true</span>, <span class="mono">None</span> becomes <span class="mono">null</span>.</p>`],
  cells: [
    { title: 'Python to JSON and back', code: R`import json
person = {"name": "Ana", "langs": ["Python", "C"], "active": True, "boss": None}
text = json.dumps(person, indent=2)
print(text)
back = json.loads(text)
print(back["langs"][0], type(back))` },
    { title: 'Reading nested data', code: R`import json
raw = '{"city": "Oslo", "days": [{"d": "Mon", "t": 4}, {"d": "Tue", "t": 7}]}'
data = json.loads(raw)
for day in data["days"]:
    print(data["city"], day["d"], day["t"], "degrees")
avg = sum(d["t"] for d in data["days"]) / len(data["days"])
print("Average:", avg)` }
  ],
  challenge: { prompt: R`<p>Parse the JSON text in <span class="mono">raw</span> and set <span class="mono">names</span> to the list of the names of the people.</p>`, starter: R`import json
raw = '{"people": [{"name": "Ana"}, {"name": "Bo"}, {"name": "Cy"}]}'
names = []
`, check: R`expect(names == ["Ana", "Bo", "Cy"], "names should be ['Ana', 'Bo', 'Cy'], but it is " + repr(names))`, solution: R`import json
raw = '{"people": [{"name": "Ana"}, {"name": "Bo"}, {"name": "Cy"}]}'
data = json.loads(raw)
names = [p["name"] for p in data["people"]]`, hint: R`data = json.loads(raw), then loop over data["people"] and take p["name"].` },
  use: R`Web APIs, config files, saving app state.`,
  good: ['Use indent=2 when humans will read it', 'Check a key exists with .get()'], watch: ['json.loads needs valid JSON: double quotes only', 'Tuples come back as lists'],
  quiz: [['loads turns text into?', ['A file', 'Python values', 'Numbers only', 'HTML'], 1, 'Text to objects.'], ['JSON null in Python?', ['0', 'None', '""', 'False'], 1, 'None.'], ['JSON uses which quotes?', ['Single', 'Double', 'Backticks', 'None'], 1, 'Double quotes only.']]
});

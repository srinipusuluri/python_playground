Lessons.add({
  id: 'hello', cat: 'basics', title: 'Your first program', sub: 'print() shows things on screen', tags: 'print output hello string',
  idea: R`<p>A <b>program</b> is a list of instructions the computer follows from top to bottom. The simplest instruction is <span class="mono">print()</span>, which shows something on the screen.</p><p>Text goes inside quotes. Quotes tell Python "this is words, not a command".</p>`,
  analogy: R`<p>A program is a recipe. The computer is a very literal cook that does exactly the steps you wrote, in order, and never guesses what you meant.</p>`,
  steps: [R`Write <span class="mono">print(</span>`, R`Put your text inside quotes`, R`Close with <span class="mono">)</span>`, R`Press Run and read the output`],
  remember: ['print("text")', R`<p>Text needs quotes. Numbers do not. Each <span class="mono">print</span> starts a new line.</p>`],
  cells: [
    { title: 'Say hello', desc: 'Change the words and run it again.', code: R`print("Hello, world!")
print("I am learning Python")
print(2 + 3)` },
    { title: 'Several things in one print', desc: 'Separate items with commas. Python puts a space between them.', code: R`print("Cats have", 4, "legs")
print("Two plus two is", 2 + 2)
print("Line one\nLine two")` }
  ],
  reading: R`<p>Each line of code runs top to bottom. <span class="mono">\n</span> inside quotes means "start a new line". Notice that <span class="mono">2 + 3</span> printed <b>5</b>: Python worked it out first.</p>`,
  challenge: { prompt: R`<p>Print exactly this line: <span class="mono">Python is fun</span></p>`, starter: R`# write your print here
`, check: R`expect(out.strip() == "Python is fun", "The output should be exactly: Python is fun")`, solution: R`print("Python is fun")`, hint: R`Use print("...") with the words inside the quotes.` },
  use: R`Every program you ever write will use print() to see what is going on, even large ones.`,
  good: ['Run your code often, after every small change', 'Read the output carefully'], watch: ['Forgetting the closing bracket', 'Using curly quotes copied from a document instead of plain " quotes'],
  quiz: [['What does print("Hi") show?', ['"Hi" with quotes', 'Hi', 'Nothing', 'An error'], 1, 'The quotes mark the text; they are not printed.'],
    ['Which line is valid Python?', ['print "Hi"', 'print("Hi")', 'Print(Hi)', 'say("Hi")'], 1, 'print needs brackets and the text needs quotes.'],
    ['What does print(2 + 3) show?', ['2 + 3', '5', '23', 'Error'], 1, 'Python does the sum first and prints the answer.']]
});

Lessons.add({
  id: 'variables', cat: 'basics', title: 'Variables', sub: 'Name a value so you can reuse it', tags: 'variable assign name type',
  idea: R`<p>A <b>variable</b> is a name that points to a value. You make one with <span class="mono">=</span>, which means "store this", not "equals".</p><p>Every value has a <b>type</b>: <span class="mono">int</span> (whole number), <span class="mono">float</span> (decimal), <span class="mono">str</span> (text), <span class="mono">bool</span> (True or False).</p>`,
  analogy: R`<p>A variable is a labelled box. The label is the name, the thing inside is the value. You can swap what is in the box any time.</p>`,
  steps: [R`Pick a clear name like <span class="mono">age</span>`, R`Write <span class="mono">age = 12</span>`, R`Use the name later: <span class="mono">print(age)</span>`, R`Change it with a new <span class="mono">=</span>`],
  remember: ['name = value', R`<p>Names use letters, digits and underscores, and cannot start with a digit. Use lower_case_with_underscores.</p>`],
  cells: [
    { title: 'Make and change variables', code: R`city = "Paris"
population = 2.1   # millions
is_capital = True
print(city, population, is_capital)

population = population + 0.1
print("Now:", population)` },
    { title: 'What type is it?', desc: 'type() tells you what kind of value you have.', code: R`print(type(7))
print(type(7.0))
print(type("7"))
print(type(True))
print(7 + 7, "7" + "7")` }
  ],
  reading: R`<p>The last line shows why types matter: numbers add up (<b>14</b>) but text sticks together (<b>77</b>).</p>`,
  challenge: { prompt: R`<p>Create a variable <span class="mono">score</span> with the value <b>10</b>, then add 5 to it so it becomes <b>15</b>.</p>`, starter: R`score = 10
# now add 5 to score
`, check: R`expect("score" in globals(), "Make a variable called score.")
expect(score == 15, "score should end up as 15, but it is " + repr(score))`, solution: R`score = 10
score = score + 5`, hint: R`score = score + 5 reads the old value, adds 5, and stores it back.` },
  use: R`Variables hold everything: user names, prices, counters, game scores.`,
  good: ['Choose names that explain themselves: price, not p', 'Use lower_case_with_underscores'], watch: ['Python is case-sensitive: Age and age are different', R`Do not name a variable <span class="mono">print</span> or <span class="mono">list</span>`],
  quiz: [['What does x = 5 do?', ['Tests if x equals 5', 'Stores 5 under the name x', 'Prints 5', 'Deletes x'], 1, '= stores a value.'],
    ['What type is "42"?', ['int', 'float', 'str', 'bool'], 2, 'Anything in quotes is text.'],
    ['Which is a valid variable name?', ['2cats', 'my-score', 'my_score', 'my score'], 2, 'Letters, digits and underscores only, not starting with a digit.']]
});

Lessons.add({
  id: 'numbers', cat: 'basics', title: 'Numbers and maths', sub: 'Arithmetic, // and %', tags: 'math operators integer float round modulo',
  idea: R`<p>Python is a great calculator. Beyond <span class="mono">+ - * /</span> there are three handy extras: <span class="mono">**</span> (power), <span class="mono">//</span> (divide and drop the remainder) and <span class="mono">%</span> (the remainder).</p>`,
  analogy: R`<p>Share 17 sweets among 5 friends. Each gets <b>3</b> (<span class="mono">17 // 5</span>) and <b>2</b> are left over (<span class="mono">17 % 5</span>).</p>`,
  steps: [R`Use <span class="mono">+ - * /</span> as on a calculator`, R`<span class="mono">**</span> raises to a power`, R`<span class="mono">//</span> and <span class="mono">%</span> give the quotient and remainder`, R`Brackets decide the order`],
  remember: ['7 // 2 = 3,  7 % 2 = 1', R`<p><span class="mono">/</span> always gives a float: <span class="mono">6 / 3</span> is <span class="mono">2.0</span>.</p>`],
  cells: [
    { title: 'The operators', code: R`print(7 + 2, 7 - 2, 7 * 2)
print(7 / 2, 7 // 2, 7 % 2)
print(2 ** 10)
print((1 + 2) * 3, 1 + 2 * 3)` },
    { title: 'Rounding and floats', code: R`print(round(3.14159, 2))
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
print(abs(-9), max(3, 8, 5), min(3, 8, 5))` }
  ],
  reading: R`<p><span class="mono">0.1 + 0.2</span> is not exactly 0.3. Computers store decimals in binary, so tiny errors appear. Round when you display money or measurements.</p>`,
  challenge: { prompt: R`<p>Set <span class="mono">minutes = 135</span>. Use <span class="mono">//</span> and <span class="mono">%</span> to create <span class="mono">hours</span> and <span class="mono">mins</span> (so 2 hours and 15 mins).</p>`, starter: R`minutes = 135
hours = 
mins = 
`, check: R`expect(hours == 2, "hours should be 2")
expect(mins == 15, "mins should be 15")`, solution: R`minutes = 135
hours = minutes // 60
mins = minutes % 60`, hint: R`There are 60 minutes in an hour. // gives whole hours, % gives what is left.` },
  use: R`Totals, averages, converting units, working out change, splitting bills.`,
  good: ['Use brackets to make the order obvious', 'round() numbers before showing them'], watch: ['/ gives a float even for whole results', 'Never compare floats with == after maths; they may differ by a tiny amount'],
  quiz: [['What is 17 % 5?', ['3', '2', '3.4', '12'], 1, 'The remainder of 17 divided by 5 is 2.'], ['What is 2 ** 3?', ['6', '8', '9', '5'], 1, '2 to the power 3 is 8.'], ['What is 7 // 2?', ['3.5', '4', '3', '1'], 2, 'Floor division drops the remainder.']]
});

Lessons.add({
  id: 'strings', cat: 'basics', title: 'Strings (text)', sub: 'Slicing, methods and f-strings', tags: 'string text f-string upper lower split join index slice',
  idea: R`<p>A <b>string</b> is a sequence of characters. You can look at one character with <span class="mono">s[0]</span>, take a piece with <span class="mono">s[1:4]</span>, and transform it with methods like <span class="mono">.upper()</span>.</p><p><b>f-strings</b> put variables inside text: <span class="mono">f"Hi {name}"</span>.</p>`,
  analogy: R`<p>A string is a row of beads, each with a position starting at <b>0</b>. Slicing cuts a section of the row; methods return a new, changed row.</p>`,
  steps: [R`Count positions from 0`, R`<span class="mono">s[a:b]</span> includes a, excludes b`, R`Methods return new strings; the old one is unchanged`, R`Use f-strings to mix text and values`],
  remember: ['s[0]  s[-1]  s[1:4]', R`<p>Strings are <b>immutable</b>: you cannot change a letter in place, only build a new string.</p>`],
  cells: [
    { title: 'Indexing and slicing', code: R`word = "Python"
print(word[0], word[-1])
print(word[1:4])
print(word[:2], word[2:])
print(len(word))` },
    { title: 'Methods and f-strings', code: R`name = "  ada lovelace  "
clean = name.strip().title()
print(clean)
print(clean.upper(), clean.lower())
print(clean.replace("Ada", "Augusta"))
words = "red,green,blue".split(",")
print(words, "-".join(words))
age = 36
print(f"{clean} was {age}, next year {age + 1}")` }
  ],
  reading: R`<p><span class="mono">split</span> turns text into a list; <span class="mono">join</span> glues a list back into text. <span class="mono">{age + 1}</span> inside an f-string is evaluated.</p>`,
  challenge: { prompt: R`<p>Given <span class="mono">word = "banana"</span>, set <span class="mono">first3</span> to its first three letters and <span class="mono">shout</span> to the whole word in capitals.</p>`, starter: R`word = "banana"
first3 = 
shout = 
`, check: R`expect(first3 == "ban", "first3 should be 'ban'")
expect(shout == "BANANA", "shout should be 'BANANA'")`, solution: R`word = "banana"
first3 = word[:3]
shout = word.upper()`, hint: R`word[:3] takes everything before position 3. .upper() makes capitals.` },
  use: R`Cleaning user input, building messages, reading names and addresses.`,
  good: ['Prefer f-strings over joining with +', 'strip() user input before using it'], watch: ['Index out of range: "abc"[5] is an error', 'Cannot add a number to text: "a" + 1'],
  quiz: [['What is "Python"[1:4]?', ['Pyt', 'yth', 'ytho', 'Pyth'], 1, 'Positions 1, 2, 3.'], ['What does "a,b".split(",") give?', ['"ab"', '["a", "b"]', '"a b"', 'Error'], 1, 'split makes a list.'], ['Can you do s[0] = "X"?', ['Yes', 'No, strings are immutable', 'Only for numbers', 'Only with .set()'], 1, 'Build a new string instead.']]
});

Lessons.add({
  id: 'input', cat: 'basics', title: 'Asking the user', sub: 'input() and converting types', tags: 'input int float convert',
  idea: R`<p><span class="mono">input("question")</span> waits for the user and gives back <b>text</b>, always. To use the answer as a number, convert it with <span class="mono">int()</span> or <span class="mono">float()</span>.</p><p>Here, the <b>Program input</b> box under the editor plays the keyboard: one line per answer.</p>`,
  analogy: R`<p>input() is a cashier asking a question and writing your reply on a slip. The slip always has words on it; it is up to you to read "12" as the number twelve.</p>`,
  steps: [R`Call <span class="mono">input("prompt")</span>`, R`Store the reply in a variable`, R`Convert with <span class="mono">int()</span> if you need a number`, R`Use it`],
  remember: ['age = int(input("Age? "))', R`<p>input() returns a <span class="mono">str</span>. <span class="mono">"5" + "5"</span> is <span class="mono">"55"</span>, not 10.</p>`],
  cells: [
    { title: 'Greeter', stdin: 'Maya\n12', code: R`name = input("Your name? ")
age = int(input("Your age? "))
print("Hello", name)
print("Next year you will be", age + 1)` },
    { title: 'The classic mistake', desc: 'Remove the int(...) fix and see what happens.', stdin: '4\n6', code: R`a = input("First number? ")
b = input("Second number? ")
print("Joined as text:", a + b)
print("Added as numbers:", int(a) + int(b))` }
  ],
  reading: R`<p>Text "4" and "6" joined to "46", but after <span class="mono">int()</span> they add to 10.</p>`,
  challenge: { prompt: R`<p>Ask for a number and print its double, like <span class="mono">Double: 14</span> when the input is 7.</p>`, stdin: '7', starter: R`n = input("Number? ")
# print "Double: " followed by the doubled number
`, check: R`import re
expect(re.search(r"Double:\s*14\b", out), "With input 7 the output should include: Double: 14")`, solution: R`n = int(input("Number? "))
print("Double:", n * 2)`, hint: R`Convert with int() first, then multiply by 2.` },
  use: R`Quizzes, calculators, forms: anything interactive.`,
  good: ['Convert right away: x = int(input(...))', 'Tell the user what you expect in the prompt'], watch: ['int("abc") crashes; the Errors lesson shows how to handle that', 'int("3.5") fails; use float() first'],
  quiz: [['What type does input() return?', ['int', 'float', 'str', 'depends'], 2, 'Always text.'], ['"3" + "4" is?', ['7', '"34"', 'Error', '12'], 1, 'Text joins.'], ['How to read a whole number?', ['int(input())', 'input(int)', 'number(input())', 'input().int'], 0, 'Wrap input() in int().']]
});

Lessons.add({
  id: 'if', cat: 'flow', title: 'Making decisions', sub: 'if, elif, else and booleans', tags: 'if else elif condition boolean compare and or not',
  idea: R`<p>An <b>if</b> statement runs a block of code only when a condition is True. <span class="mono">elif</span> adds more options and <span class="mono">else</span> catches everything else.</p><p>The block is marked by a colon and <b>indentation</b> (4 spaces).</p>`,
  analogy: R`<p>A traffic light: if it is green, go; elif amber, slow down; else stop. Only one branch happens.</p>`,
  steps: [R`Write a condition: <span class="mono">age >= 18</span>`, R`End the line with a colon`, R`Indent the code that belongs inside`, R`Add <span class="mono">elif</span> / <span class="mono">else</span> if needed`],
  remember: ['==  !=  <  >  <=  >=', R`<p><span class="mono">=</span> stores, <span class="mono">==</span> compares. Combine tests with <span class="mono">and</span>, <span class="mono">or</span>, <span class="mono">not</span>.</p>`],
  cells: [
    { title: 'Grade bands', desc: 'Change score and run again. Try Step through to watch which branch is taken.', code: R`score = 72
if score >= 90:
    grade = "A"
elif score >= 70:
    grade = "B"
else:
    grade = "C"
print("Grade:", grade)` },
    { title: 'and / or / not', code: R`age = 15
has_ticket = True
if age >= 12 and has_ticket:
    print("Welcome in")
if age < 5 or age > 65:
    print("Discount")
print(not has_ticket)
print(5 > 3, 5 == 3, "a" < "b")` }
  ],
  reading: R`<p>Python checks the conditions in order and takes the <b>first</b> that is True. A score of 95 is also >= 70, but the A branch wins because it is first.</p>`,
  challenge: { prompt: R`<p>Given <span class="mono">n</span>, set <span class="mono">kind</span> to <span class="mono">"even"</span> or <span class="mono">"odd"</span>. Your code is tested with several values of <span class="mono">n</span>.</p>`, starter: R`n = 7
kind = ""
# set kind to "even" or "odd"
`, check: R`expect(kind == "odd", "With n = 7, kind should be 'odd'")
src2 = source.replace("n = 7", "n = 10", 1)
ns = {}
exec(src2, ns)
expect(ns["kind"] == "even", "With n = 10, kind should be 'even'. Did you test n instead of a fixed number?")`, solution: R`n = 7
if n % 2 == 0:
    kind = "even"
else:
    kind = "odd"`, hint: R`A number is even when n % 2 == 0.` },
  use: R`Every decision in software: logins, game rules, validation.`,
  good: ['Keep conditions simple and readable', 'Put the most specific test first'], watch: ['Using = instead of ==', 'Forgetting the colon or the indentation'],
  quiz: [['Which tests equality?', ['=', '==', '=>', '!'], 1, '== compares.'], ['If score is 95, which branch runs in the grade code?', ['A', 'B', 'C', 'All'], 0, 'First true branch only.'], ['What does not True give?', ['True', 'False', '0', 'Error'], 1, 'not flips it.']]
});

Lessons.add({
  id: 'for', cat: 'flow', title: 'Loops with for', sub: 'Repeat things with range() and lists', tags: 'for loop range iterate accumulator break continue',
  idea: R`<p>A <b>for loop</b> repeats a block once for each item. <span class="mono">range(5)</span> gives 0,1,2,3,4. You can also loop over a string or a list.</p><p>A common pattern is the <b>accumulator</b>: start a total at 0 and add to it each time round.</p>`,
  analogy: R`<p>Handing out worksheets: for each student in the row, give one sheet. The loop variable is "the student in front of me right now".</p>`,
  steps: [R`<span class="mono">for item in something:</span>`, R`Indent the body`, R`The variable takes each value in turn`, R`Use <span class="mono">break</span> to stop early`],
  remember: ['range(start, stop, step)', R`<p>range stops <b>before</b> the stop value. <span class="mono">range(1, 4)</span> is 1, 2, 3.</p>`],
  cells: [
    { title: 'Counting and totals', desc: 'Try Step through to watch total grow.', code: R`total = 0
for n in range(1, 6):
    total = total + n
    print("n =", n, "total =", total)
print("Sum:", total)` },
    { title: 'Loop over text and lists', code: R`for letter in "abc":
    print(letter.upper())

for fruit in ["apple", "kiwi", "plum"]:
    print(fruit, len(fruit))

for i in range(10, 0, -3):
    print(i)` }
  ],
  challenge: { prompt: R`<p>Use a loop to add up the numbers from 1 to 100 into <span class="mono">total</span> (the answer is 5050).</p>`, starter: R`total = 0
# loop here
`, check: R`expect(total == 5050, "total should be 5050, but it is " + repr(total))
expect("for" in source or "while" in source, "Use a loop to do it.")`, solution: R`total = 0
for n in range(1, 101):
    total += n`, hint: R`range(1, 101) goes from 1 to 100. Add each n to total.` },
  use: R`Processing every row of a file, every pixel of an image, every message in a chat.`,
  good: ['Prefer looping directly over items, not indexes', 'Name the loop variable after one item: for fruit in fruits'], watch: ['range(5) never reaches 5', 'Changing a list while looping over it'],
  quiz: [['What does range(3) give?', ['1,2,3', '0,1,2', '0,1,2,3', '3'], 1, 'Starts at 0, stops before 3.'], ['What does break do?', ['Skips one round', 'Stops the loop', 'Restarts', 'Crashes'], 1, 'It leaves the loop.'], ['An accumulator starts at?', ['the first item', '0 (or empty)', '1 always', 'None'], 1, 'Start neutral, then add.']]
});

Lessons.add({
  id: 'while', cat: 'flow', title: 'Loops with while', sub: 'Repeat until something changes', tags: 'while loop condition infinite break',
  idea: R`<p>A <b>while loop</b> repeats as long as its condition is True. Use it when you do not know in advance how many rounds are needed.</p><p>Something inside the loop must eventually make the condition False, or it runs forever.</p>`,
  analogy: R`<p>"Keep stirring until the sauce thickens". You do not count stirs; you check the sauce each time.</p>`,
  steps: [R`Set up a starting value`, R`<span class="mono">while condition:</span>`, R`Do the work and <b>change</b> something`, R`Loop checks again`],
  remember: ['while keep_going:', R`<p>If the condition never becomes False you get an infinite loop. The Stop button (and a 12 second limit) rescue you here.</p>`],
  cells: [
    { title: 'Doubling', code: R`money = 100
years = 0
while money < 200:
    money = money * 1.07
    years += 1
print("Doubled after", years, "years")` },
    { title: 'Guessing game', stdin: '3\n8\n5', desc: 'The secret is 5. The program input box holds the guesses.', code: R`secret = 5
guess = 0
tries = 0
while guess != secret:
    guess = int(input("Guess: "))
    tries += 1
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
print("Got it in", tries, "tries")` }
  ],
  challenge: { prompt: R`<p>Start with <span class="mono">n = 1</span> and keep doubling it while it is less than 1000. At the end <span class="mono">n</span> should be 1024.</p>`, starter: R`n = 1
# while loop here
`, check: R`expect(n == 1024, "n should end at 1024, but it is " + repr(n))
expect("while" in source, "Use a while loop.")`, solution: R`n = 1
while n < 1000:
    n = n * 2`, hint: R`while n < 1000: then n = n * 2 inside.` },
  use: R`Menus that repeat, retrying a network call, games that run until you quit.`,
  good: ['Make sure the loop body changes the condition', 'Use break for "stop right now"'], watch: ['Infinite loops', 'Off-by-one: < versus <='],
  quiz: [['When prefer while over for?', ['Never', 'Unknown number of rounds', 'Looping a list', 'Printing'], 1, 'while waits for a condition.'], ['What stops an infinite loop?', ['Nothing', 'Condition becoming False or break', 'print', 'Restarting the computer only'], 1, 'Change the condition or break.'], ['while False: runs how many times?', ['0', '1', 'forever', 'Error'], 0, 'Never starts.']]
});

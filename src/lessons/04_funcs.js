Lessons.add({
  id: 'functions', cat: 'funcs', title: 'Functions', sub: 'Reusable blocks with def and return', tags: 'function def return parameter argument default',
  idea: R`<p>A <b>function</b> is a named block of code you can run many times. It takes <b>parameters</b> (inputs) and hands back a result with <span class="mono">return</span>.</p>`,
  analogy: R`<p>A vending machine: put in a coin and a choice (the inputs), get a snack back (the return value). You do not need to know how it works inside.</p>`,
  steps: [R`<span class="mono">def name(params):</span>`, R`Indent the body`, R`<span class="mono">return</span> the answer`, R`Call it: <span class="mono">name(args)</span>`],
  remember: ['def f(x): return x * 2', R`<p>Defining a function does not run it. A function with no <span class="mono">return</span> gives back <span class="mono">None</span>.</p>`],
  cells: [
    { title: 'Define and call', desc: 'Step through to watch the jump into the function and back.', code: R`def area(width, height):
    return width * height

room = area(4, 5)
print("Room:", room)
print("Hall:", area(2, 10))` },
    { title: 'Default values', code: R`def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ana"))
print(greet("Bo", "Hi"))
print(greet(greeting="Hey", name="Cy"))` }
  ],
  challenge: { prompt: R`<p>Write a function <span class="mono">is_even(n)</span> that returns <b>True</b> if n is even and <b>False</b> otherwise.</p>`, starter: R`def is_even(n):
    pass
`, check: R`expect(callable(is_even), "Define a function called is_even.")
expect(call(is_even, 4) is True, "is_even(4) should return True")
expect(call(is_even, 7) is False, "is_even(7) should return False")
expect(call(is_even, 0) is True, "is_even(0) should return True")`, solution: R`def is_even(n):
    return n % 2 == 0`, hint: R`n % 2 == 0 is already True or False. Return it.` },
  use: R`Everything: splitting a big program into small named steps you can test.`,
  good: ['One function, one job', 'Return values instead of printing inside, so the result can be reused'], watch: ['Forgetting return gives None', 'Calling without brackets: area instead of area(4, 5)'],
  quiz: [['What does return do?', ['Prints', 'Sends a value back and exits', 'Repeats', 'Imports'], 1, 'It ends the function with a result.'], ['A function without return gives?', ['0', 'None', '""', 'Error'], 1, 'None.'], ['def runs the function?', ['Yes', 'No, it only defines it', 'Sometimes', 'Only once'], 1, 'You must call it.']]
});

Lessons.add({
  id: 'scope', cat: 'funcs', title: 'Scope and good functions', sub: 'Local vs global, and docstrings', tags: 'scope local global docstring pure side effect',
  idea: R`<p>Variables made <b>inside</b> a function are <b>local</b>: they vanish when it ends. A function can read globals, but should normally get its inputs as parameters and send results out with return.</p>`,
  analogy: R`<p>Each function is a private room. Notes written on the room's whiteboard are wiped when you leave. Pass things in through the door (parameters) and carry results out (return).</p>`,
  steps: [R`Local names live only inside`, R`Parameters are local too`, R`Return what the caller needs`, R`Add a docstring to explain it`],
  remember: ['def f(x):\n    """What it does."""', R`<p>If you assign a name inside a function, it is a new local variable, even if a global has the same name.</p>`],
  cells: [
    { title: 'Local variables', desc: 'Step through to see "GLOBAL VARIABLES" and the function frame as separate boxes.', code: R`total = 100

def add_tax(price):
    tax = price * 0.2
    return price + tax

print(add_tax(50))
print(total)
# print(tax)   # NameError: tax only exists inside the function` },
    { title: 'Docstrings and help', code: R`def average(nums):
    """Return the mean of a list of numbers."""
    return sum(nums) / len(nums)

print(average([2, 4, 9]))
print(average.__doc__)` }
  ],
  challenge: { prompt: R`<p>Write <span class="mono">average(nums)</span> returning the mean, and <b>return 0</b> for an empty list instead of crashing.</p>`, starter: R`def average(nums):
    pass
`, check: R`expect(callable(average), "Define average(nums).")
expect(call(average, [2, 4, 9]) == 5, "average([2, 4, 9]) should be 5")
expect(call(average, []) == 0, "average([]) should be 0")`, solution: R`def average(nums):
    if not nums:
        return 0
    return sum(nums) / len(nums)`, hint: R`Check for an empty list first: if not nums: return 0.` },
  use: R`Writing code others can read, test and reuse.`,
  good: ['Pass inputs as parameters', 'Write a one-line docstring'], watch: ['Mutating a list passed in changes the caller\'s list', 'UnboundLocalError when you assign a name you also read'],
  quiz: [['Where does a local variable live?', ['Everywhere', 'Only inside its function', 'In a file', 'Forever'], 1, 'Gone when the function ends.'], ['A docstring is?', ['A comment with #', 'A string at the top of a function', 'A variable', 'A loop'], 1, 'Triple-quoted description.'], ['Best way to get data into a function?', ['global variables', 'parameters', 'input only', 'print'], 1, 'Parameters keep it testable.']]
});

Lessons.add({
  id: 'modules', cat: 'funcs', title: 'Modules and the standard library', sub: 'import math, random, datetime and more', tags: 'import module math random datetime statistics collections',
  idea: R`<p>Python comes with hundreds of ready-made tools called <b>modules</b>. <span class="mono">import math</span> gives you <span class="mono">math.sqrt</span>, <span class="mono">import random</span> gives dice and shuffles.</p>`,
  analogy: R`<p>A toolbox in the garage. You do not make a hammer each time. You go and fetch the one you need with <span class="mono">import</span>.</p>`,
  steps: [R`<span class="mono">import module</span>`, R`Use <span class="mono">module.thing</span>`, R`Or <span class="mono">from math import sqrt</span>`, R`Use <span class="mono">dir(module)</span> to explore`],
  remember: ['import math', R`<p>Use <span class="mono">random.seed(n)</span> to make "random" results repeatable.</p>`],
  cells: [
    { title: 'math and statistics', code: R`import math, statistics
print(math.sqrt(144), math.pi)
print(math.floor(3.9), math.ceil(3.1))
data = [2, 4, 4, 4, 5, 5, 7, 9]
print(statistics.mean(data), statistics.median(data), statistics.stdev(data))` },
    { title: 'random and collections', code: R`import random
from collections import Counter
random.seed(42)
print(random.randint(1, 6))
print(random.choice(["red", "green", "blue"]))
cards = list(range(1, 6))
random.shuffle(cards)
print(cards)
print(Counter("mississippi").most_common(2))` }
  ],
  challenge: { prompt: R`<p>Use the <span class="mono">math</span> module to set <span class="mono">hyp</span> to the hypotenuse of a right triangle with sides 3 and 4.</p>`, starter: R`import math
hyp = 
`, check: R`expect(abs(hyp - 5) < 1e-9, "hyp should be 5.0")
expect("math." in source, "Use the math module (for example math.sqrt or math.hypot).")`, solution: R`import math
hyp = math.sqrt(3 ** 2 + 4 ** 2)`, hint: R`math.sqrt(3**2 + 4**2), or math.hypot(3, 4).` },
  use: R`Dates and times, JSON, maths, random numbers, counting: all without installing anything.`,
  good: ['Look in the standard library first', 'Put imports at the top'], watch: ['Do not name your file the same as a module (random.py)', 'This playground has no numpy or pandas; they need a separate install'],
  quiz: [['How to use sqrt after import math?', ['sqrt(9)', 'math.sqrt(9)', 'import sqrt', 'math(sqrt, 9)'], 1, 'Prefix with the module name.'], ['What does random.seed(1) do?', ['Nothing', 'Makes results repeatable', 'Makes them slower', 'Deletes'], 1, 'Same seed, same sequence.'], ['Counter is from?', ['math', 'collections', 'random', 'sys'], 1, 'collections.Counter.']]
});

const ERRORS = [
  ['SyntaxError: missing colon', R`score = 80
if score > 50
    print("pass")`, R`Python could not understand the line because of how it is written. Here the <span class="mono">if</span> line is missing its colon.`, R`Add <span class="mono">:</span> at the end of the if line.`],
  ['NameError: name is not defined', R`total = 10
print(totl)`, R`You used a name Python has never seen: usually a typo, or a variable you have not made yet.`, R`Spell it exactly the same each time: <span class="mono">total</span>.`],
  ['TypeError: mixing text and numbers', R`age = 12
print("Age: " + age)`, R`You cannot add text and a number.`, R`Convert it with <span class="mono">str(age)</span> or use an f-string: <span class="mono">f"Age: {age}"</span>.`],
  ['IndexError: list index out of range', R`colors = ["red", "green"]
print(colors[2])`, R`A list of 2 items has positions 0 and 1 only.`, R`Use <span class="mono">colors[1]</span> or <span class="mono">colors[-1]</span> for the last item.`],
  ['KeyError: missing dictionary key', R`ages = {"Ana": 30}
print(ages["Bo"])`, R`That key is not in the dictionary.`, R`Use <span class="mono">ages.get("Bo", "unknown")</span>.`],
  ['ValueError: bad conversion', R`n = int("twelve")`, R`The text cannot be turned into a number.`, R`Convert only text like <span class="mono">"12"</span>, or catch the error with try/except.`],
  ['ZeroDivisionError', R`print(10 / 0)`, R`Dividing by zero is impossible.`, R`Check the divisor first: <span class="mono">if b != 0:</span>.`],
  ['IndentationError', R`def hello():
print("hi")`, R`Code inside a function, loop or if must be indented.`, R`Indent the body by 4 spaces.`]
];
const CHEAT = [
  ['Printing and variables', R`name = "Ana"
age = 12
print(f"{name} is {age}")
print(type(age))`],
  ['Decisions', R`x = 7
if x > 10:
    print("big")
elif x > 5:
    print("medium")
else:
    print("small")`],
  ['Loops', R`for i in range(3):
    print(i)
n = 3
while n > 0:
    print("n", n)
    n -= 1`],
  ['Lists', R`nums = [3, 1, 2]
nums.append(9)
print(sorted(nums), len(nums), nums[0], nums[-1])
print([n * 2 for n in nums if n > 1])`],
  ['Dictionaries', R`d = {"a": 1}
d["b"] = 2
for k, v in d.items():
    print(k, v)
print(d.get("z", 0))`],
  ['Functions', R`def add(a, b=10):
    """Return a + b."""
    return a + b
print(add(1), add(1, 2))`],
  ['Errors', R`try:
    int("x")
except ValueError as e:
    print("bad:", e)`],
  ['Classes', R`class Dog:
    def __init__(self, name):
        self.name = name
    def bark(self):
        return self.name + " says woof"
print(Dog("Rex").bark())`]
];
const GLOSSARY = [
  ['Argument', 'The actual value you pass into a function when you call it.'], ['Attribute', 'A variable that belongs to an object.'],
  ['Boolean', 'A value that is True or False.'], ['Bug', 'A mistake in a program.'], ['Class', 'A blueprint for making objects.'],
  ['Comment', 'A note for humans starting with #. Python ignores it.'], ['Dictionary', 'A collection of key: value pairs.'], ['Exception', 'An error raised while a program runs.'],
  ['Float', 'A number with a decimal point.'], ['Function', 'A named, reusable block of code.'], ['Immutable', 'Cannot be changed after it is made (strings, tuples).'],
  ['Index', 'The position of an item, starting at 0.'], ['Integer', 'A whole number.'], ['Iterate', 'To go through items one by one.'],
  ['List', 'An ordered, changeable collection.'], ['Loop', 'Code that repeats.'], ['Method', 'A function that belongs to an object, like s.upper().'],
  ['Module', 'A file of ready-made code you import.'], ['Object', 'A thing made from a class, holding data and behaviour.'], ['Parameter', 'A name in a function definition that receives an argument.'],
  ['Return value', 'The result a function sends back.'], ['Scope', 'Where a variable can be seen.'], ['String', 'Text.'], ['Tuple', 'An ordered collection that cannot be changed.'],
  ['Variable', 'A name that refers to a value.']
];

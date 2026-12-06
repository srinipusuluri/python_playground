Lessons.add({
  id: 'classes', cat: 'oop', title: 'Classes and objects', sub: 'Bundle data and behaviour', tags: 'class object self init method attribute',
  idea: R`<p>A <b>class</b> is a blueprint. An <b>object</b> is one thing built from it. The blueprint says what data each object holds (<b>attributes</b>) and what it can do (<b>methods</b>).</p>`,
  analogy: R`<p>A class is a cookie cutter, the objects are the cookies. Every cookie has its own icing (data) but the same shape and the same "eat" action (methods).</p>`,
  steps: [R`<span class="mono">class Dog:</span>`, R`<span class="mono">__init__</span> sets up each new object`, R`<span class="mono">self</span> means "this object"`, R`Make one: <span class="mono">d = Dog("Rex")</span>`],
  remember: ['class Name:\n    def __init__(self, ...):', R`<p>Every method takes <span class="mono">self</span> first; Python passes it automatically when you call <span class="mono">obj.method()</span>.</p>`],
  cells: [
    { title: 'A bank account', desc: 'Step through to watch balance change inside the object.', code: R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def describe(self):
        return f"{self.owner} has {self.balance}"

a = Account("Ana", 100)
b = Account("Bo")
a.deposit(50)
print(a.describe())
print(b.describe())` },
    { title: 'Printing objects nicely', code: R`class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __repr__(self):
        return f"Point({self.x}, {self.y})"
    def move(self, dx, dy):
        return Point(self.x + dx, self.y + dy)

p = Point(1, 2)
print(p, p.move(3, 3))` }
  ],
  challenge: { prompt: R`<p>Write a class <span class="mono">Counter</span> that starts at 0, has a method <span class="mono">add()</span> that increases the count by 1, and an attribute <span class="mono">count</span>.</p>`, starter: R`class Counter:
    pass
`, check: R`expect("Counter" in globals(), "Define class Counter.")
c = Counter()
expect(getattr(c, "count", None) == 0, "A new Counter should have count == 0")
c.add(); c.add()
expect(c.count == 2, "After add() twice, count should be 2")`, solution: R`class Counter:
    def __init__(self):
        self.count = 0
    def add(self):
        self.count += 1`, hint: R`Set self.count = 0 in __init__. add() does self.count += 1.` },
  use: R`Games (players, enemies), apps (users, orders), almost every large program.`,
  good: ['Give classes singular noun names, capitalised', 'Keep methods small'], watch: ['Forgetting self in a method', 'Forgetting self. before an attribute'],
  quiz: [['What is self?', ['A module', 'The object itself', 'A loop', 'A class'], 1, 'The object the method runs on.'], ['__init__ runs when?', ['Object is created', 'Program ends', 'Never', 'Each print'], 0, 'It sets up a new object.'], ['Class vs object?', ['Same thing', 'Blueprint vs thing made from it', 'Object is bigger', 'Class is a number'], 1, 'Blueprint and instance.']]
});

Lessons.add({
  id: 'inherit', cat: 'oop', title: 'Inheritance', sub: 'Build new classes from old ones', tags: 'inheritance super override polymorphism',
  idea: R`<p>A class can <b>inherit</b> from another, getting all its attributes and methods for free, then add or change some. Changing one is called <b>overriding</b>.</p>`,
  analogy: R`<p>"A puppy is a dog, and a dog is an animal". Puppies inherit eating and sleeping from animals and add their own tricks.</p>`,
  steps: [R`<span class="mono">class Dog(Animal):</span>`, R`Dog gets Animal's methods`, R`Redefine a method to override it`, R`<span class="mono">super()</span> calls the parent's version`],
  remember: ['class Child(Parent):', R`<p>Same method name, different behaviour per class, called through the same code, is <b>polymorphism</b>.</p>`],
  cells: [
    { title: 'Animals', code: R`class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return "..."
    def intro(self):
        return f"{self.name} says {self.speak()}"

class Dog(Animal):
    def speak(self):
        return "Woof"

class Cat(Animal):
    def speak(self):
        return "Meow"

for pet in [Dog("Rex"), Cat("Tom"), Animal("Thing")]:
    print(pet.intro())` },
    { title: 'Using super()', code: R`class Shape:
    def __init__(self, name):
        self.name = name

class Square(Shape):
    def __init__(self, side):
        super().__init__("square")
        self.side = side
    def area(self):
        return self.side ** 2

s = Square(4)
print(s.name, s.area(), isinstance(s, Shape))` }
  ],
  challenge: { prompt: R`<p>Class <span class="mono">Bird</span> is given. Write <span class="mono">Penguin(Bird)</span> that overrides <span class="mono">fly()</span> to return <span class="mono">"cannot fly"</span>.</p>`, starter: R`class Bird:
    def fly(self):
        return "flying"

class Penguin(Bird):
    pass
`, check: R`expect(Bird().fly() == "flying", "Leave Bird as it is.")
expect(issubclass(Penguin, Bird), "Penguin must inherit from Bird.")
expect(Penguin().fly() == "cannot fly", "Penguin().fly() should return 'cannot fly'")`, solution: R`class Bird:
    def fly(self):
        return "flying"

class Penguin(Bird):
    def fly(self):
        return "cannot fly"`, hint: R`Define fly inside Penguin with the new return value.` },
  use: R`Frameworks, game objects, any set of things that share behaviour.`,
  good: ['Use inheritance for "is a" relationships', 'Prefer simple classes over deep trees'], watch: ['Forgetting super().__init__()', 'Over-using inheritance when a function would do'],
  quiz: [['Overriding means?', ['Deleting a class', 'Redefining a parent method', 'Importing', 'Copying'], 1, 'The child supplies its own version.'], ['super() gives?', ['The parent class', 'A module', 'A loop', 'self'], 0, 'Access to the parent.'], ['isinstance(Dog(), Animal)?', ['False', 'True', 'Error', 'None'], 1, 'A Dog is an Animal.']]
});

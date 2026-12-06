Lessons.add({
  id: 'lists', cat: 'data', title: 'Lists', sub: 'Ordered, changeable collections', tags: 'list append remove sort index slice len',
  idea: R`<p>A <b>list</b> holds many values in order, inside square brackets. You can add, remove, sort and slice it, and loop over it.</p>`,
  analogy: R`<p>A shopping list on paper: items in order, you can add or cross off, and you can read item number 3.</p>`,
  steps: [R`Make one: <span class="mono">nums = [3, 1, 2]</span>`, R`Read: <span class="mono">nums[0]</span>`, R`Change: <span class="mono">append, remove, sort</span>`, R`Loop: <span class="mono">for n in nums</span>`],
  remember: ['list.append(x)   len(list)   sorted(list)', R`<p>Lists are <b>mutable</b>: methods like <span class="mono">append</span> change the list itself and return None.</p>`],
  cells: [
    { title: 'Basic list work', code: R`nums = [30, 10, 20]
nums.append(40)
print(nums, len(nums))
print(nums[0], nums[-1], nums[1:3])
nums.sort()
print(nums)
print(sum(nums), max(nums), min(nums))
print(20 in nums)` },
    { title: 'List comprehension', desc: 'A one-line loop that builds a list.', code: R`squares = [n * n for n in range(1, 8)]
print(squares)
evens = [n for n in range(20) if n % 2 == 0]
print(evens)
names = ["ana", "bo", "cy"]
print([s.title() for s in names])` }
  ],
  reading: R`<p>The pattern is <span class="mono">[what for item in source if condition]</span>.</p>`,
  challenge: { prompt: R`<p>Given <span class="mono">nums</span>, build <span class="mono">big</span>: a list of only the numbers greater than 10, in the same order.</p>`, starter: R`nums = [4, 15, 8, 23, 11, 2]
big = []
`, check: R`expect(big == [15, 23, 11], "big should be [15, 23, 11], but it is " + repr(big))`, solution: R`nums = [4, 15, 8, 23, 11, 2]
big = [n for n in nums if n > 10]`, hint: R`Loop over nums and keep n only if n > 10 (a comprehension with if, or a for loop with append).` },
  use: R`Scores, to-do items, rows of data, anything you have many of.`,
  good: ['Use sorted() to leave the original unchanged', 'Use comprehensions for simple transforms'], watch: ['x = x.sort() sets x to None', 'IndexError when the position is too big'],
  quiz: [['nums[-1] is?', ['first', 'last', 'error', 'length'], 1, 'Negative counts from the end.'], ['What does append return?', ['The list', 'None', 'The item', 'True'], 1, 'It changes the list and returns None.'], ['len([1,2,3])?', ['2', '3', '4', '1'], 1, 'Three items.']]
});

Lessons.add({
  id: 'dicts', cat: 'data', title: 'Dictionaries', sub: 'Look things up by key', tags: 'dict key value get items counting',
  idea: R`<p>A <b>dictionary</b> stores <b>key: value</b> pairs. You look up a value by its key, fast, no matter how big it is.</p>`,
  analogy: R`<p>A phone book: look up a name (the key) to get a number (the value).</p>`,
  steps: [R`Make: <span class="mono">d = {"a": 1}</span>`, R`Read: <span class="mono">d["a"]</span> or <span class="mono">d.get("a", 0)</span>`, R`Add or change: <span class="mono">d["b"] = 2</span>`, R`Loop: <span class="mono">for k, v in d.items()</span>`],
  remember: ['d[key] = value', R`<p>Use <span class="mono">.get(key, default)</span> to avoid a KeyError when a key may be missing.</p>`],
  cells: [
    { title: 'A price list', code: R`prices = {"apple": 0.5, "melon": 3.0}
prices["kiwi"] = 0.8
print(prices["apple"])
print(prices.get("grape", "not sold"))
for item, cost in prices.items():
    print(item, "costs", cost)
print("kiwi" in prices, len(prices))` },
    { title: 'Counting with a dict', code: R`text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
best = max(counts, key=counts.get)
print("Most common:", best, counts[best])` }
  ],
  challenge: { prompt: R`<p>Count how many times each letter appears in <span class="mono">word = "hello"</span> into a dict called <span class="mono">freq</span> (so <span class="mono">freq["l"]</span> is 2).</p>`, starter: R`word = "hello"
freq = {}
`, check: R`expect(freq == {"h": 1, "e": 1, "l": 2, "o": 1}, "freq should be {'h': 1, 'e': 1, 'l': 2, 'o': 1}, but it is " + repr(freq))`, solution: R`word = "hello"
freq = {}
for ch in word:
    freq[ch] = freq.get(ch, 0) + 1`, hint: R`Loop over the letters. freq.get(ch, 0) + 1 handles the first time you see a letter.` },
  use: R`Settings, JSON data, counting, caches, anything "name to value".`,
  good: ['Use .get() for optional keys', 'Keys must be unchangeable (strings, numbers, tuples)'], watch: ['KeyError for missing keys', 'Keys are unique: assigning again overwrites'],
  quiz: [['How to read a key safely?', ['d[k]', 'd.get(k)', 'd.k', 'd(k)'], 1, '.get returns None (or a default) if missing.'], ['Can two keys be equal?', ['Yes', 'No, the second overwrites', 'Only strings', 'Error'], 1, 'Keys are unique.'], ['for k, v in d.items() gives?', ['keys only', 'values only', 'key and value', 'indexes'], 2, 'Both.']]
});

Lessons.add({
  id: 'tuples-sets', cat: 'data', title: 'Tuples and sets', sub: 'Fixed groups and unique items', tags: 'tuple set unique unpack union intersection',
  idea: R`<p>A <b>tuple</b> is like a list that cannot change: <span class="mono">(3, 4)</span>. A <b>set</b> keeps only unique items and is great for "is it in here?" and removing duplicates.</p>`,
  analogy: R`<p>A tuple is a GPS coordinate: fixed, a pair that belongs together. A set is a guest list: nobody appears twice and order does not matter.</p>`,
  steps: [R`Tuple: <span class="mono">p = (3, 4)</span>`, R`Unpack: <span class="mono">x, y = p</span>`, R`Set: <span class="mono">{1, 2, 2}</span> becomes <span class="mono">{1, 2}</span>`, R`Combine with <span class="mono">| &amp; -</span>`],
  remember: ['set(list) removes duplicates', R`<p>Sets have no order and no indexing. Use <span class="mono">sorted(s)</span> to show them in order.</p>`],
  cells: [
    { title: 'Tuples', code: R`point = (3, 4)
x, y = point
print(x, y)
def min_max(nums):
    return min(nums), max(nums)
low, high = min_max([5, 2, 9])
print(low, high)` },
    { title: 'Sets', code: R`a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a | b), sorted(a & b), sorted(a - b))
dupes = [1, 2, 2, 3, 3, 3]
print(sorted(set(dupes)))
print(3 in a, 9 in a)` }
  ],
  challenge: { prompt: R`<p>Given the list <span class="mono">emails</span> with repeats, set <span class="mono">unique</span> to a sorted list of the distinct emails.</p>`, starter: R`emails = ["b@x.com", "a@x.com", "b@x.com", "c@x.com", "a@x.com"]
unique = []
`, check: R`expect(unique == ["a@x.com", "b@x.com", "c@x.com"], "unique should be the three distinct emails in sorted order, but it is " + repr(unique))`, solution: R`emails = ["b@x.com", "a@x.com", "b@x.com", "c@x.com", "a@x.com"]
unique = sorted(set(emails))`, hint: R`set() removes duplicates and sorted() puts the result in order (it returns a list).` },
  use: R`Removing duplicates, fast membership tests, returning two values from a function.`,
  good: ['Use tuples for small fixed records', 'Use sets for membership tests'], watch: ['{} is an empty dict, not an empty set; use set()', 'Tuple with one item needs a comma: (5,)'],
  quiz: [['Which removes duplicates?', ['list()', 'set()', 'tuple()', 'dict()'], 1, 'Sets hold unique items.'], ['Can you change a tuple item?', ['Yes', 'No', 'Only numbers', 'Only with append'], 1, 'Tuples are immutable.'], ['What is {1,2} & {2,3}?', ['{1,2,3}', '{2}', '{1,3}', '{}'], 1, 'The overlap.']]
});

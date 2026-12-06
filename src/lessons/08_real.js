Lessons.add({
  id: 'text', cat: 'real', title: 'Project: word counter', sub: 'Clean text, count words, rank them', tags: 'project text count words split dict sort',
  idea: R`<p>Put it together: take a paragraph, clean it, split it into words, count them with a dictionary, and rank the results. This pattern is the heart of search engines and text analysis.</p>`,
  analogy: R`<p>Counting votes: read each ballot, put a tally mark under the right name, then see who has the most.</p>`,
  steps: [R`Lower-case and remove punctuation`, R`<span class="mono">split()</span> into words`, R`Count with a dict or <span class="mono">Counter</span>`, R`Sort by count and show the top`],
  remember: ['sorted(d.items(), key=lambda kv: kv[1], reverse=True)', R`<p><span class="mono">key=</span> tells sorted what to sort by. <span class="mono">lambda</span> is a tiny unnamed function.</p>`],
  cells: [
    { title: 'Top words', code: R`text = """The quick brown fox jumps over the lazy dog.
The dog barks; the fox runs away. Quick, quick!"""

cleaned = ""
for ch in text.lower():
    if ch.isalpha() or ch == " " or ch == "\n":
        cleaned += ch
counts = {}
for w in cleaned.split():
    counts[w] = counts.get(w, 0) + 1

ranked = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)
for word, n in ranked[:4]:
    print(f"{word:8} {n}")` },
    { title: 'Plot it', code: R`import chart
words = ["the", "quick", "fox", "dog"]
chart.bar(words, [4, 3, 2, 2])
chart.show(title="Word counts", ylabel="times")` }
  ],
  challenge: { prompt: R`<p>Write <span class="mono">longest(sentence)</span> that returns the longest word in the sentence (the first one if tied).</p>`, starter: R`def longest(sentence):
    pass
`, check: R`expect(callable(longest), "Define longest(sentence).")
expect(call(longest, "I love programming in Python") == "programming", "longest('I love programming in Python') should be 'programming'")
expect(call(longest, "aa bb cc") == "aa", "With a tie, return the first word.")`, solution: R`def longest(sentence):
    best = ""
    for w in sentence.split():
        if len(w) > len(best):
            best = w
    return best`, hint: R`Loop over sentence.split(), keeping the longest so far. Use > not >= so ties keep the first.` },
  use: R`Search, spam filters, summarising feedback, any text data.`,
  good: ['Clean the data before counting', 'Break the task into small functions'], watch: ['Punctuation sticks to words unless you remove it', 'Upper and lower case count as different words'],
  quiz: [['Why lower-case first?', ['Prettier', '"The" and "the" should match', 'Required', 'Faster'], 1, 'So the same word is counted once.'], ['sorted(..., reverse=True) gives?', ['Smallest first', 'Largest first', 'Random', 'Unchanged'], 1, 'Descending order.'], ['What is lambda?', ['A loop', 'A small unnamed function', 'A module', 'A type'], 1, 'Handy for key=.']]
});

Lessons.add({
  id: 'sim', cat: 'real', title: 'Project: simulating chance', sub: 'Dice, averages and the law of large numbers', tags: 'project random simulation dice probability histogram',
  idea: R`<p>You can learn about chance by <b>simulating</b> it. Roll virtual dice thousands of times and watch the pattern appear. With few rolls results are noisy; with many they settle near the true probability.</p>`,
  analogy: R`<p>Flip a coin 4 times and you may see 4 heads. Flip it 4,000 times and it will be very close to half. The more tries, the more reliable the average.</p>`,
  steps: [R`<span class="mono">random.seed()</span> for repeatability`, R`Repeat an experiment many times`, R`Count outcomes`, R`Chart the result`],
  remember: ['random.randint(1, 6)', R`<p>Probability is roughly <b>favourable outcomes / total tries</b>.</p>`],
  cells: [
    { title: 'Two dice', code: R`import random
random.seed(7)
sums = {}
for _ in range(3000):
    s = random.randint(1, 6) + random.randint(1, 6)
    sums[s] = sums.get(s, 0) + 1
for s in sorted(sums):
    print(s, "#" * (sums[s] // 25), sums[s])` },
    { title: 'Chart the distribution', code: R`import random, chart
random.seed(7)
rolls = [random.randint(1, 6) + random.randint(1, 6) for _ in range(3000)]
chart.hist(rolls, bins=11)
chart.show(title="Sum of two dice", xlabel="sum", ylabel="count")` }
  ],
  reading: R`<p>7 is the most common sum because it can be made in 6 ways (1+6, 2+5, ... 6+1), while 2 can only be made one way.</p>`,
  challenge: { prompt: R`<p>Estimate the chance of rolling a <b>six</b> with one die by simulating 6000 rolls with <span class="mono">random.seed(1)</span>. Set <span class="mono">p</span> to the fraction of sixes (it should be close to 0.167).</p>`, starter: R`import random
random.seed(1)
p = 0
`, check: R`expect(0.14 < p < 0.19, "p should be near 0.167, but it is " + repr(p))
expect("randint" in source or "choice" in source or "random()" in source, "Simulate the rolls with the random module.")`, solution: R`import random
random.seed(1)
sixes = 0
for _ in range(6000):
    if random.randint(1, 6) == 6:
        sixes += 1
p = sixes / 6000`, hint: R`Count how many of 6000 rolls equal 6, then divide by 6000.` },
  use: R`Games, risk estimates, testing ideas before building them.`,
  good: ['Use a seed while developing', 'Run lots of trials'], watch: ['Small samples lie', 'Without a seed every run is different'],
  quiz: [['Why more trials?', ['Prettier', 'Averages settle near truth', 'Faster', 'Required'], 1, 'Law of large numbers.'], ['Most likely sum of two dice?', ['2', '6', '7', '12'], 2, 'Six ways to make 7.'], ['random.seed does?', ['Slows', 'Makes it repeatable', 'Deletes', 'Nothing'], 1, 'Same seed, same numbers.']]
});

Lessons.add({
  id: 'knn', cat: 'real', title: 'Project: a tiny AI', sub: 'Predict with nearest neighbours in pure Python', tags: 'project ai machine learning knn distance predict classify',
  idea: R`<p>Here is machine learning with no libraries. To classify a new fruit, look at the <b>closest known fruits</b> and let them vote. That is <b>k-nearest neighbours</b>. You need only a distance function and a loop.</p>`,
  analogy: R`<p>New in town and unsure which restaurant is good? Ask the three people sitting nearest you what they like. The majority wins.</p>`,
  steps: [R`Store examples with labels`, R`Measure distance to each`, R`Sort and keep the closest k`, R`Take a vote`],
  remember: ['distance = sqrt((x1-x2)² + (y1-y2)²)', R`<p>The labelled examples are the "training data". No fitting is needed: the data <i>is</i> the model.</p>`],
  cells: [
    { title: 'Apples or oranges?', desc: 'Each fruit is (weight in grams, bumpiness 1-10).', code: R`import math
from collections import Counter

fruits = [((150, 2), "apple"), ((160, 3), "apple"), ((140, 2), "apple"),
          ((190, 8), "orange"), ((200, 9), "orange"), ((180, 7), "orange")]

def distance(a, b):
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)

def predict(point, k=3):
    near = sorted(fruits, key=lambda f: distance(f[0], point))[:k]
    votes = Counter(label for _, label in near)
    return votes.most_common(1)[0][0]

print(predict((155, 3)))
print(predict((195, 8)))
print(predict((170, 5)))` },
    { title: 'See the data', code: R`import chart
chart.scatter([150, 160, 140], [2, 3, 2], label="apple")
chart.scatter([190, 200, 180], [8, 9, 7], label="orange")
chart.show(title="Fruit", xlabel="weight (g)", ylabel="bumpiness")` }
  ],
  challenge: { prompt: R`<p>Write <span class="mono">nearest(point, points)</span> that returns the point in the list closest to <span class="mono">point</span> (use straight-line distance).</p>`, starter: R`def nearest(point, points):
    pass
`, check: R`expect(callable(nearest), "Define nearest(point, points).")
pts = [(0, 0), (5, 5), (9, 1)]
expect(call(nearest, (6, 4), pts) == (5, 5), "nearest((6, 4), ...) should be (5, 5)")
expect(call(nearest, (8, 0), pts) == (9, 1), "nearest((8, 0), ...) should be (9, 1)")`, solution: R`import math
def nearest(point, points):
    return min(points, key=lambda p: math.dist(p, point))`, hint: R`min(points, key=...) with a key that measures distance to point. math.dist(a, b) does it for you.` },
  use: R`Recommendations, medical screening, anything that can be framed as "find similar examples".`,
  good: ['Scale features to similar ranges', 'Choose an odd k to avoid ties'], watch: ['Slow with very big data', 'Distance is meaningless if features have very different scales (grams vs 1-10)'],
  quiz: [['What does k mean in k-NN?', ['Number of features', 'Number of neighbours that vote', 'Kilometres', 'Kernel'], 1, 'How many neighbours.'], ['Does k-NN train a model?', ['Yes, slowly', 'No, it stores the data', 'Only on a GPU', 'It needs numpy'], 1, 'The data is the model.'], ['Why odd k?', ['Speed', 'Avoid tied votes', 'Required', 'Memory'], 1, 'No 50-50 splits.']]
});

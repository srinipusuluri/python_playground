Lessons.add({
  id: 'turtle', cat: 'fun', title: 'Drawing with turtle', sub: 'Move a pen and make pictures', tags: 'turtle draw forward left color loop shapes',
  idea: R`<p>The <span class="mono">turtle</span> module gives you a pen on a canvas. Tell it to move <span class="mono">forward</span> and turn <span class="mono">left</span> or <span class="mono">right</span>, and it draws as it goes.</p><p>Loops make this powerful: four forward-and-turn steps draw a square.</p>`,
  analogy: R`<p>You are giving walking directions to a robot holding a pen: "walk 100 steps, turn 90 degrees, repeat".</p>`,
  steps: [R`<span class="mono">import turtle</span>`, R`<span class="mono">forward(d)</span>, <span class="mono">left(a)</span>`, R`Repeat with a for loop`, R`<span class="mono">color()</span>, <span class="mono">penup()</span> and <span class="mono">goto()</span> add control`],
  remember: ['for _ in range(4): forward(100); left(90)', R`<p>For a regular shape with n sides, turn <b>360 / n</b> degrees each corner.</p>`],
  cells: [
    { title: 'A square and a star', code: R`import turtle as t
for _ in range(4):
    t.forward(80)
    t.left(90)

t.penup(); t.goto(-150, -100); t.pendown()
t.color("gold")
for _ in range(5):
    t.forward(120)
    t.right(144)` },
    { title: 'A colourful spiral', desc: 'Change the angle (91) to 89 or 120 for different art.', code: R`import turtle as t
t.speed(0)
colors = ["red", "orange", "green", "blue", "purple"]
for i in range(80):
    t.color(colors[i % 5])
    t.forward(i * 3)
    t.left(91)` }
  ],
  reading: R`<p>The picture is drawn when the program finishes. Use Replay to watch it get drawn.</p>`,
  challenge: { prompt: R`<p>Draw a <b>triangle</b> with sides of 100 using a loop. (Hint: how many degrees at each corner?) The checker looks for three drawn lines.</p>`, starter: R`import turtle as t
`, check: R`lines = [i for i in scene if i["t"] == "line"]
expect(len(lines) == 3, "A triangle has exactly 3 sides, so you should draw 3 lines.")`, solution: R`import turtle as t
for _ in range(3):
    t.forward(100)
    t.left(120)`, hint: R`Repeat 3 times: forward(100), left(120).` },
  use: R`Learning loops visually, generative art, teaching.`,
  good: ['Use loops, not copy-paste', 'Use penup() before moving without drawing'], watch: ['turtle here is a lightweight version that draws on the page', 'Large angles and distances can leave the canvas'],
  quiz: [['Turn per corner for a square?', ['45', '90', '120', '180'], 1, '360/4 = 90.'], ['What does penup do?', ['Erases', 'Moves without drawing', 'Stops', 'Colours'], 1, 'Lifts the pen.'], ['Turn for a triangle?', ['60', '90', '120', '45'], 2, '360/3 = 120.']]
});

Lessons.add({
  id: 'charts', cat: 'fun', title: 'Charts', sub: 'Plot numbers with bar, line and scatter', tags: 'chart plot bar line scatter hist data visualization',
  idea: R`<p>A picture of numbers shows patterns that a table hides. In this playground the small <span class="mono">chart</span> module provides <span class="mono">bar</span>, <span class="mono">line</span>, <span class="mono">scatter</span> and <span class="mono">hist</span>, then <span class="mono">show()</span> to draw it.</p><p>The idea mirrors matplotlib, the standard Python plotting library, so you can transfer what you learn.</p>`,
  analogy: R`<p>A chart is a map of your data. You decide which numbers go along each road (axis) and what kind of marker to use.</p>`,
  steps: [R`<span class="mono">import chart</span>`, R`Call <span class="mono">chart.bar(labels, values)</span> or line/scatter`, R`Add labels in <span class="mono">chart.show(title=..., xlabel=...)</span>`, R`Read it`],
  remember: ['chart.line(xs, ys)  chart.show(title="...")', R`<p>Bar needs labels and heights. Line and scatter need x and y lists of the same length.</p>`],
  cells: [
    { title: 'A bar chart', code: R`import chart
fruits = ["apple", "kiwi", "plum", "pear"]
sold = [30, 12, 21, 18]
chart.bar(fruits, sold)
chart.show(title="Fruit sold", ylabel="kg")` },
    { title: 'Lines you compute', code: R`import chart
xs = list(range(0, 11))
chart.line(xs, [x for x in xs], label="linear")
chart.line(xs, [x * x / 10 for x in xs], label="quadratic")
chart.show(title="Growth", xlabel="time", ylabel="size")` }
  ],
  challenge: { prompt: R`<p>Plot the cubes of 1 to 10 as a <b>line</b> chart (x from 1 to 10, y = x cubed) and call <span class="mono">chart.show()</span>.</p>`, starter: R`import chart
`, check: R`expect(len(figs) >= 1, "Call chart.show() to draw the chart.")
s = figs[-1]["series"][0]
expect(s["k"] == "line", "Use chart.line for a line chart.")
expect(s["y"] == [x**3 for x in range(1, 11)], "y should be the cubes of 1..10 (1, 8, 27, ...).")`, solution: R`import chart
xs = list(range(1, 11))
chart.line(xs, [x ** 3 for x in xs])
chart.show(title="Cubes")`, hint: R`xs = list(range(1, 11)); chart.line(xs, [x**3 for x in xs]); chart.show().` },
  use: R`Reports, science, exploring any dataset before using it.`,
  good: ['Always label the axes and give a title', 'Choose bar for categories and line for change over time'], watch: ['Mismatched list lengths', 'A chart without show() draws nothing'],
  quiz: [['Best chart for sales per product?', ['line', 'bar', 'scatter', 'none'], 1, 'Categories suit bars.'], ['Which draws the chart?', ['chart.line', 'chart.show', 'print', 'import'], 1, 'show renders it.'], ['Scatter shows?', ['A trend over time only', 'Individual points', 'Totals', 'Text'], 1, 'Each (x, y) as a dot.']]
});

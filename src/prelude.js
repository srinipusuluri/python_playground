'use strict';
const R = String.raw;
const CATS = {
  basics: ['Python Basics', '--c0'], flow: ['Decisions & Loops', '--c3'], data: ['Collections', '--c1'],
  funcs: ['Functions & Modules', '--c2'], safe: ['Errors & Files', '--c5'], oop: ['Objects', '--c4'],
  fun: ['Draw & Plot', '--c7'], real: ['Real Programs', '--c6'], tools: ['Study Tools', '--c0']
};
const Lessons = { list: [], byId: {}, add(l) { this.list.push(l); this.byId[l.id] = l; } };

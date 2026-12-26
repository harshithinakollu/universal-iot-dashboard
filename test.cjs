// Minimal DOM for a dependency-free smoke test in Node 20+.
const assert = require('node:assert/strict');
const nodes = new Map();
class Element {
  constructor(value='') { this.value = value; this.children = []; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) {
    this.children = items;
    this.value = items[0]?.value ?? '';
  }
  setAttribute(key, value) { this[key] = value; }
  click() { this.onclick?.(); }
}
function get(key) {
  if (!nodes.has(key)) nodes.set(key,new Element());
  return nodes.get(key);
}
global.Option = Element;
global.document = {getElementById:get, querySelector:get, createElement:()=>new Element()};
require('./app.js');
assert.equal(get('cards').children.length,3);
assert.equal(get('devices').children.length,2);
assert.match(get('value').textContent,/60 samples/);
get('devices').value = 'studio';
get('devices').onchange();
assert.ok(get('polyline').points.length);
if (process.env.IOT_TOKEN) {
  get('url').value = 'http://127.0.0.1:8080';
  get('token').value = process.env.IOT_TOKEN;
  get('form').onsubmit({preventDefault(){}});
  setTimeout(()=>{
    assert.match(get('status').textContent,/Connected/);
    assert.equal(get('devices').value,'node-7');
    assert.match(get('value').textContent,/^-1.25 /);
    get('demo').click();
    console.log('Collector integration passed');
  },1200);
}

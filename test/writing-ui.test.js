const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const wanakana = require("wanakana");

class FakeClassList {
  constructor() { this.values = new Set(); }
  add(value) { this.values.add(value); }
  remove(value) { this.values.delete(value); }
  toggle(value, force) {
    const enabled = force === undefined ? !this.values.has(value) : force;
    if (enabled) this.values.add(value); else this.values.delete(value);
    return enabled;
  }
}

class FakeElement {
  constructor(id = "") {
    this.id = id;
    this.children = [];
    this.listeners = new Map();
    this.classList = new FakeClassList();
    this.attributes = new Map();
    this.dataset = {};
    this.hidden = false;
    this.disabled = false;
    this.value = "";
    this.textContent = "";
    this.className = "";
    this.parentElement = null;
  }
  addEventListener(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(callback);
  }
  dispatch(type) { for (const callback of this.listeners.get(type) || []) callback({ target: this }); }
  click() { if (!this.disabled) this.dispatch("click"); }
  append(...items) { for (const item of items) { item.parentElement = this; this.children.push(item); } }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  get lastElementChild() { return this.children.at(-1); }
}

test("halaman menghubungkan input Romaji ke kana dan pencarian Kanji lokal", () => {
  const projectRoot = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
  const elementIds = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const elements = new Map(elementIds.map((id) => [id, new FakeElement(id)]));
  const radios = ["hiragana", "mixed"].map((value, index) => {
    const radio = new FakeElement(); radio.value = value; radio.checked = index === 0; return radio;
  });
  const typeButtons = ["hiragana", "katakana"].map((type) => { const button = new FakeElement(); button.dataset.type = type; return button; });
  elements.get("writingCheckBtn").disabled = true;

  const document = {
    getElementById: (id) => elements.get(id),
    createElement: () => new FakeElement(),
    querySelectorAll: (selector) => {
      if (selector === ".type-btn") return typeButtons;
      if (selector === ".answer-btn") return elements.get("answersWrap").children;
      if (selector === 'input[name="writingType"]') return radios;
      return [];
    },
    querySelector: () => radios.find((radio) => radio.checked),
  };
  const window = {
    scrollTo() {},
    clearInterval() {},
    clearTimeout() {},
    alert(message) { throw new Error(message); },
  };
  const context = vm.createContext({ window, document, wanakana });
  for (const filename of ["writing-converter.js", "kanji-dictionary.js", "kanji-lookup.js", "script.js"]) {
    vm.runInContext(fs.readFileSync(path.join(projectRoot, filename), "utf8"), context, { filename });
  }

  elements.get("writingModeBtn").click();
  elements.get("startWritingBtn").click();
  const input = elements.get("romajiInput");
  input.value = "watashi wa nihongo o benkyou shimasu";
  input.dispatch("input");
  assert.equal(elements.get("hiraganaOutput").textContent, "わたしはにほんごをべんきょうします");
  assert.equal(elements.get("kanjiOutput").textContent, "私は日本語を勉強します");

  input.value = "hashi";
  input.dispatch("input");
  assert.equal(elements.get("kanjiCandidateList").children.length, 3);

  radios[0].checked = false;
  radios[1].checked = true;
  elements.get("startWritingBtn").click();
  assert.equal(elements.get("katakanaResultRow").hidden, false);
});

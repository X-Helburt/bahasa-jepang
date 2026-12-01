const test = require("node:test");
const assert = require("node:assert/strict");
const dictionary = require("../kanji-dictionary.js");
const writing = require("../writing-converter.js")(require("wanakana"));
const { convert } = require("../kanji-lookup.js");

test("mencocokkan kalimat lengkap sebelum kata per kata", () => {
  const romaji = "watashi wa nihongo o benkyou shimasu";
  const result = convert(romaji, writing.convertRomaji(romaji).hiragana);
  assert.equal(result.status, "matched");
  assert.equal(result.hiragana, "わたしはにほんごをべんきょうします");
  assert.equal(result.kanji, "私は日本語を勉強します");
  assert.equal(result.meaning, "Saya belajar bahasa Jepang.");
});

test("mempertahankan tanda baca pada kecocokan kalimat", () => {
  const romaji = "watashi wa nihongo o benkyou shimasu.";
  const result = convert(romaji, writing.convertRomaji(romaji).hiragana);
  assert.equal(result.hiragana, "わたしはにほんごをべんきょうします。");
  assert.equal(result.kanji, "私は日本語を勉強します。");
});

test("menampilkan Kanji untuk daftar kosakata yang disediakan", () => {
  const expected = { watashi: "私", nihongo: "日本語", gakusei: "学生", sensei: "先生", gakko: "学校", neko: "猫", inu: "犬", tomodachi: "友達", hon: "本", mizu: "水" };
  for (const [romaji, kanji] of Object.entries(expected)) {
    const result = convert(romaji, writing.convertRomaji(romaji).hiragana);
    assert.equal(result.kanji, kanji, `${romaji} cocok`);
  }
});

test("memetakan kata berjarak dan mempertahankan partikel", () => {
  const romaji = "watashi wa inu";
  const result = convert(romaji, writing.convertRomaji(romaji).hiragana);
  assert.equal(result.kanji, "私は犬");
  assert.equal(result.hiragana, "わたしはいぬ");
  assert.equal(result.status, "partial");
});

test("tidak memilih Kanji otomatis untuk bacaan yang ambigu", () => {
  const result = convert("hashi", writing.convertRomaji("hashi").hiragana);
  assert.equal(result.status, "ambiguous");
  assert.equal(result.kanji, "はし");
  assert.deepEqual(result.candidates.map((candidate) => candidate.kanji), ["箸", "橋", "端"]);
});

test("mempertahankan Hiragana untuk kosakata yang belum tersedia", () => {
  const result = convert("sakura", writing.convertRomaji("sakura").hiragana);
  assert.equal(result.status, "unavailable");
  assert.equal(result.kanji, "");
  assert.equal(result.hiragana, "さくら");
});

test("kamus mendukung entri kata, kalimat, dan kandidat", () => {
  assert.ok(dictionary.every((entry) => entry.romaji && entry.reading));
  assert.ok(dictionary.some((entry) => entry.type === "sentence"));
  assert.ok(dictionary.some((entry) => entry.type === "ambiguous" && entry.candidates.length > 1));
});

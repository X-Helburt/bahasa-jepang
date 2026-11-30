const test = require("node:test");
const assert = require("node:assert/strict");
const wanakana = require("wanakana");
const { convertRomaji, normalizeJapaneseAnswer } = require("../writing-converter.js")(wanakana);

test("mengonversi kata Romaji ke Hiragana dan Katakana", () => {
  const result = convertRomaji("watashi");
  assert.equal(result.hiragana, "わたし");
  assert.equal(result.katakana, "ワタシ");
  assert.equal(result.isIncomplete, false);
});

test("mendukung kata latihan yang disediakan", () => {
  assert.equal(convertRomaji("nihongo").hiragana, "にほんご");
  assert.equal(convertRomaji("gakusei").hiragana, "がくせい");
  assert.equal(convertRomaji("sensei").hiragana, "せんせい");
  assert.equal(convertRomaji("neko").hiragana, "ねこ");
});

test("mengubah partikel kalimat umum dengan ejaan Jepang", () => {
  const result = convertRomaji("watashi wa nihongo o benkyou shiteimasu");
  assert.equal(result.hiragana, "わたしはにほんごをべんきょうしています");
  assert.equal(result.katakana, "ワタシハニホンゴヲベンキョウシテイマス");
});

test("menandai input Romaji yang belum selesai", () => {
  assert.equal(convertRomaji("watash").isIncomplete, true);
});

test("normalisasi jawaban mengabaikan spasi dan variasi Unicode", () => {
  assert.equal(normalizeJapaneseAnswer("わたし は　にほんご"), "わたしはにほんご");
});

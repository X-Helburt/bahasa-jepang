(function exposeKanjiDictionary(root, entries) {
  if (typeof module === "object" && module.exports) module.exports = entries;
  else root.KANJI_DICTIONARY = entries;
})(typeof globalThis === "undefined" ? this : globalThis, [
  {
    type: "sentence",
    romaji: "watashi wa nihongo o benkyou shimasu",
    reading: "わたしはにほんごをべんきょうします",
    kanji: "私は日本語を勉強します",
    meaning: "Saya belajar bahasa Jepang.",
  },
  {
    type: "sentence",
    romaji: "watashi wa nihongo o benkyou shiteimasu",
    reading: "わたしはにほんごをべんきょうしています",
    kanji: "私は日本語を勉強しています",
    meaning: "Saya sedang belajar bahasa Jepang.",
  },
  {
    type: "sentence",
    romaji: "watashi wa gakusei desu",
    reading: "わたしはがくせいです",
    kanji: "私は学生です",
    meaning: "Saya seorang siswa.",
  },
  { type: "word", reading: "わたし", romaji: "watashi", kanji: "私", meaning: "saya" },
  { type: "word", reading: "にほんご", romaji: "nihongo", kanji: "日本語", meaning: "bahasa Jepang" },
  { type: "word", reading: "がくせい", romaji: "gakusei", kanji: "学生", meaning: "siswa; mahasiswa" },
  { type: "word", reading: "せんせい", romaji: "sensei", kanji: "先生", meaning: "guru; pengajar" },
  { type: "word", reading: "がっこう", romaji: ["gakko", "gakkou"], kanji: "学校", meaning: "sekolah", usage: "Bentuk panjang juga ditulis gakkou." },
  { type: "word", reading: "ねこ", romaji: "neko", kanji: "猫", meaning: "kucing" },
  { type: "word", reading: "いぬ", romaji: "inu", kanji: "犬", meaning: "anjing" },
  { type: "word", reading: "ともだち", romaji: "tomodachi", kanji: "友達", meaning: "teman" },
  { type: "word", reading: "ほん", romaji: "hon", kanji: "本", meaning: "buku" },
  { type: "word", reading: "みず", romaji: "mizu", kanji: "水", meaning: "air" },
  { type: "word", reading: "べんきょう", romaji: "benkyou", kanji: "勉強", meaning: "belajar; studi" },
  {
    type: "ambiguous",
    reading: "はし",
    romaji: "hashi",
    meaning: "Bacaan ini memiliki beberapa arti.",
    candidates: [
      { kanji: "箸", meaning: "sumpit" },
      { kanji: "橋", meaning: "jembatan" },
      { kanji: "端", meaning: "ujung; tepi" },
    ],
  },
]);

(function exposeWritingConverter(root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory;
  } else {
    root.JapaneseWriting = factory(root.wanakana);
  }
})(typeof globalThis === "undefined" ? this : globalThis, function createWritingConverter(library) {
  function getLibrary(providedLibrary) {
    const converter = providedLibrary || library || (typeof globalThis !== "undefined" ? globalThis.wanakana : null);
    if (!converter || typeof converter.toHiragana !== "function" || typeof converter.toKatakana !== "function") {
      throw new Error("WanaKana belum tersedia. Jalankan npm install di folder proyek.");
    }
    return converter;
  }

  function normalizeRomajiParticles(romaji) {
    return String(romaji)
      .replace(/(^|\s)wa(?=\s|$)/gi, "$1ha")
      .replace(/(^|\s)o(?=\s|$)/gi, "$1wo")
      .replace(/(^|\s)e(?=\s|$)/gi, "$1he");
  }

  function convertRomaji(romaji, providedLibrary) {
    const source = String(romaji || "").slice(0, 240);
    const kanaInput = normalizeRomajiParticles(source);
    const converter = getLibrary(providedLibrary);
    const hiragana = converter.toHiragana(kanaInput).replace(/[\s\u3000]+/gu, "").normalize("NFC");
    const katakana = converter.toKatakana(kanaInput).replace(/[\s\u3000]+/gu, "").normalize("NFC");

    return {
      romaji: source,
      hiragana,
      katakana,
      isIncomplete: /[a-z]/i.test(hiragana),
    };
  }

  function normalizeJapaneseAnswer(value) {
    return String(value || "").normalize("NFKC").replace(/[\s\u3000]+/gu, "");
  }

  return { convertRomaji, normalizeJapaneseAnswer };
});

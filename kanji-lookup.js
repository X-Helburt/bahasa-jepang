(function exposeKanjiLookup(root, factory) {
  if (typeof module === "object" && module.exports) {
    const dictionary = require("./kanji-dictionary.js");
    const writing = require("./writing-converter.js")(require("wanakana"));
    module.exports = factory(dictionary, writing);
  } else {
    root.KanjiLookup = factory(root.KANJI_DICTIONARY, root.JapaneseWriting);
  }
})(typeof globalThis === "undefined" ? this : globalThis, function createKanjiLookup(dictionary, writing) {
  const entries = dictionary || [];
  const normalizeRomaji = (value) => String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/\s+/gu, " ")
    .replace(/[.!?。！？]+$/u, "");

  const aliasesFor = (entry) => Array.isArray(entry.romaji) ? entry.romaji : [entry.romaji];
  const punctuationToJapanese = (value) => value
    .replace(/,/gu, "、")
    .replace(/\./gu, "。")
    .replace(/!/gu, "！")
    .replace(/\?/gu, "？")
    .replace(/;/gu, "；")
    .replace(/:/gu, "：");

  function convert(romaji, fallbackHiragana) {
    const source = String(romaji || "").trim();
    const normalized = normalizeRomaji(source);
    const fallback = String(fallbackHiragana || "").normalize("NFC");
    const endingPunctuation = source.match(/[,.!?;:]+$/u)?.[0] || "";
    const ending = punctuationToJapanese(endingPunctuation);
    if (!normalized) return { status: "empty", kanji: "", hiragana: "", meaning: "", candidates: [] };

    const sentence = entries.find((entry) => entry.type === "sentence" && normalizeRomaji(entry.romaji) === normalized);
    if (sentence) {
      return {
        status: "matched",
        kanji: sentence.kanji + ending,
        hiragana: sentence.reading + ending,
        meaning: sentence.meaning,
        candidates: [],
      };
    }

    const oneWord = !/\s/u.test(normalized);
    const directMatches = entries.filter((entry) => entry.type !== "sentence" && aliasesFor(entry).some((alias) => normalizeRomaji(alias) === normalized));
    if (oneWord && directMatches.length === 1) {
      const entry = directMatches[0];
      if (entry.type === "ambiguous") {
        return {
          status: "ambiguous",
          kanji: entry.reading,
          hiragana: entry.reading,
          meaning: entry.meaning,
          candidates: entry.candidates.map((candidate) => ({ ...candidate, reading: entry.reading })),
        };
      }
      return { status: "matched", kanji: entry.kanji + ending, hiragana: entry.reading + ending, meaning: entry.meaning, candidates: [] };
    }

    const tokens = normalized.split(" ");
    const convertedTokens = tokens.map((token) => {
      const punctuation = token.match(/^([,.;:!?]*)(.*?)([,.;:!?]*)$/u);
      const leading = punctuation ? punctuation[1] : "";
      const word = punctuation ? punctuation[2] : token;
      const trailing = punctuation ? punctuation[3] : "";
      const matches = entries.filter((entry) => entry.type !== "sentence" && aliasesFor(entry).some((alias) => normalizeRomaji(alias) === word));
      const kana = writing.convertRomaji(word).hiragana;

      if (matches.length === 1 && matches[0].type === "word") {
        return { kanji: matches[0].kanji, hiragana: matches[0].reading, meaning: matches[0].meaning, candidates: [], found: true };
      }
      if (matches.length === 1 && matches[0].type === "ambiguous") {
        return {
          kanji: matches[0].reading,
          hiragana: matches[0].reading,
          meaning: "",
          candidates: matches[0].candidates.map((candidate) => ({ ...candidate, reading: matches[0].reading })),
          found: true,
          ambiguous: true,
        };
      }
      return {
        kanji: kana,
        hiragana: kana,
        meaning: "",
        candidates: [],
        found: false,
      };
    }).map((part, index) => {
      const punctuation = tokens[index].match(/^([,.;:!?]*)(.*?)([,.;:!?]*)$/u);
      const leading = punctuation ? punctuationToJapanese(punctuation[1]) : "";
      const trailing = punctuation ? punctuationToJapanese(punctuation[3]) : "";
      return { ...part, kanji: `${leading}${part.kanji}${trailing}`, hiragana: `${leading}${part.hiragana}${trailing}` };
    });

    const matchedAny = convertedTokens.some((part) => part.found);
    const candidates = convertedTokens.flatMap((part) => part.candidates);
    const hasAmbiguity = candidates.length > 0;
    const kanji = convertedTokens.map((part) => part.kanji).join("");
    const hiragana = convertedTokens.map((part) => part.hiragana).join("") || fallback;

    return {
      status: hasAmbiguity ? "ambiguous" : matchedAny ? "partial" : "unavailable",
      kanji: matchedAny ? kanji : "",
      hiragana: hiragana || fallback,
      meaning: "",
      candidates,
    };
  }

  return { convert, normalizeRomaji };
});

/* ================= DATA KANA ================= */
const KANA_DATA = {
  hiragana: {
    vokal: [["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"]],
    ka: [["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"]],
    sa: [["さ", "sa"], ["し", "shi"], ["す", "su"], ["せ", "se"], ["そ", "so"]],
    ta: [["た", "ta"], ["ち", "chi"], ["つ", "tsu"], ["て", "te"], ["と", "to"]],
    na: [["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"]],
    ha: [["は", "ha"], ["ひ", "hi"], ["ふ", "fu"], ["へ", "he"], ["ほ", "ho"]],
    ma: [["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"]],
    ya: [["や", "ya"], ["ゆ", "yu"], ["よ", "yo"]],
    ra: [["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"]],
    wa: [["わ", "wa"], ["を", "wo"], ["ん", "n"]],
  },
  katakana: {
    vokal: [["ア", "a"], ["イ", "i"], ["ウ", "u"], ["エ", "e"], ["オ", "o"]],
    ka: [["カ", "ka"], ["キ", "ki"], ["ク", "ku"], ["ケ", "ke"], ["コ", "ko"]],
    sa: [["サ", "sa"], ["シ", "shi"], ["ス", "su"], ["セ", "se"], ["ソ", "so"]],
    ta: [["タ", "ta"], ["チ", "chi"], ["ツ", "tsu"], ["テ", "te"], ["ト", "to"]],
    na: [["ナ", "na"], ["ニ", "ni"], ["ヌ", "nu"], ["ネ", "ne"], ["ノ", "no"]],
    ha: [["ハ", "ha"], ["ヒ", "hi"], ["フ", "fu"], ["ヘ", "he"], ["ホ", "ho"]],
    ma: [["マ", "ma"], ["ミ", "mi"], ["ム", "mu"], ["メ", "me"], ["モ", "mo"]],
    ya: [["ヤ", "ya"], ["ユ", "yu"], ["ヨ", "yo"]],
    ra: [["ラ", "ra"], ["リ", "ri"], ["ル", "ru"], ["レ", "re"], ["ロ", "ro"]],
    wa: [["ワ", "wa"], ["ヲ", "wo"], ["ン", "n"]],
  },
};

const GROUP_LABELS = { vokal: "a - o", ka: "ka - ko", sa: "sa - so", ta: "ta - to", na: "na - no", ha: "ha - ho", ma: "ma - mo", ya: "ya - yo", ra: "ra - ro", wa: "wa - n" };
const QUESTIONS_PER_ROUND = 15;
const QUESTION_TIME_LIMIT = 8000;
const views = ["modeScreen", "soundSetupScreen", "writingSetupScreen", "writingPracticeScreen", "quizScreen", "summaryScreen"];

let currentType = "hiragana";
let selectedGroups = new Set(Object.keys(GROUP_LABELS));
let writingType = "hiragana";
let writingChecked = 0;
let writingCorrect = 0;
let quizPool = [];
let currentQuestion = null;
let score = 0;
let streak = 0;
let bestStreak = 0;
let totalAnswered = 0;
let totalCorrect = 0;
let totalTimeSpent = 0;
let questionStartTime = 0;
let timerInterval = null;
let transitionTimeout = null;
let answerLocked = false;

const $ = (id) => document.getElementById(id);

function clearQuizTimers() {
  window.clearInterval(timerInterval);
  window.clearTimeout(transitionTimeout);
  timerInterval = null;
  transitionTimeout = null;
}

function showView(viewId) {
  clearQuizTimers();
  views.forEach((id) => {
    const view = $(id);
    const isCurrent = id === viewId;
    view.hidden = !isCurrent;
    view.classList.toggle("is-hidden", !isCurrent);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderGroupList() {
  const wrap = $("groupList");
  wrap.replaceChildren();
  Object.entries(GROUP_LABELS).forEach(([key, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `group-btn${selectedGroups.has(key) ? " is-selected" : ""}`;
    button.textContent = label;
    button.setAttribute("aria-pressed", String(selectedGroups.has(key)));
    button.addEventListener("click", () => {
      if (selectedGroups.has(key)) selectedGroups.delete(key);
      else selectedGroups.add(key);
      renderGroupList();
    });
    wrap.append(button);
  });
  $("selectionCount").textContent = `${selectedGroups.size} dipilih`;
  $("startQuizBtn").disabled = selectedGroups.size === 0;
}

function selectType(type) {
  currentType = type;
  document.querySelectorAll(".type-btn").forEach((button) => {
    const selected = button.dataset.type === type;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function buildPool() {
  return [...selectedGroups].flatMap((key) => KANA_DATA[currentType][key]);
}

function startQuiz() {
  quizPool = buildPool();
  if (quizPool.length < 4) {
    window.alert("Pilih kelompok huruf dengan total minimal 4 karakter.");
    return;
  }
  clearQuizTimers();
  score = 0;
  streak = 0;
  bestStreak = 0;
  totalAnswered = 0;
  totalCorrect = 0;
  totalTimeSpent = 0;
  answerLocked = false;
  $("quizTypeLabel").textContent = currentType === "hiragana" ? "Hiragana" : "Katakana";
  showView("quizScreen");
  nextQuestion();
}

function nextQuestion() {
  if (totalAnswered >= QUESTIONS_PER_ROUND) {
    showSummary();
    return;
  }
  answerLocked = false;
  totalAnswered += 1;
  $("quizProgress").textContent = `${totalAnswered} / ${QUESTIONS_PER_ROUND}`;
  $("speedTagWrap").textContent = "";

  const correctIndex = Math.floor(Math.random() * quizPool.length);
  currentQuestion = quizPool[correctIndex];
  const options = [currentQuestion];
  const usedIndices = new Set([correctIndex]);
  while (options.length < 4 && options.length < quizPool.length) {
    const index = Math.floor(Math.random() * quizPool.length);
    if (!usedIndices.has(index)) {
      usedIndices.add(index);
      options.push(quizPool[index]);
    }
  }
  shuffle(options);

  $("kanaChar").textContent = currentQuestion[0];
  const answers = $("answersWrap");
  answers.replaceChildren();
  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-btn";
    button.textContent = option[1];
    button.dataset.correct = String(option === currentQuestion);
    button.addEventListener("click", () => selectAnswer(button));
    answers.append(button);
  });
  updateStatsDisplay();
  startTimer();
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
}

function startTimer() {
  questionStartTime = Date.now();
  const bar = $("timerBar");
  const progress = bar.parentElement;
  bar.style.width = "100%";
  progress.setAttribute("aria-valuenow", "100");
  window.clearInterval(timerInterval);
  timerInterval = window.setInterval(() => {
    const elapsed = Date.now() - questionStartTime;
    const percent = Math.max(0, 100 - (elapsed / QUESTION_TIME_LIMIT) * 100);
    bar.style.width = `${percent}%`;
    progress.setAttribute("aria-valuenow", String(Math.round(percent)));
    if (elapsed >= QUESTION_TIME_LIMIT) timeUp();
  }, 50);
}

function timeUp() {
  if (answerLocked) return;
  answerLocked = true;
  window.clearInterval(timerInterval);
  timerInterval = null;
  streak = 0;
  totalTimeSpent += QUESTION_TIME_LIMIT;
  markAnswerButtons(null);
  $("speedTagWrap").textContent = `Waktu habis · Jawaban benar: ${currentQuestion[1]}`;
  updateStatsDisplay();
  scheduleNextStep();
}

function selectAnswer(button) {
  if (answerLocked) return;
  answerLocked = true;
  window.clearInterval(timerInterval);
  timerInterval = null;
  const elapsed = Math.min(Date.now() - questionStartTime, QUESTION_TIME_LIMIT);
  totalTimeSpent += elapsed;
  const isCorrect = button.dataset.correct === "true";
  if (isCorrect) {
    totalCorrect += 1;
    streak += 1;
    bestStreak = Math.max(bestStreak, streak);
    const speedBonus = elapsed < 2000 ? 20 : elapsed < 4000 ? 15 : elapsed < 6000 ? 10 : 5;
    score += speedBonus + streak;
  } else {
    streak = 0;
  }
  markAnswerButtons(button);
  const speed = elapsed < 2000 ? "Kilat" : elapsed < 4000 ? "Cepat" : elapsed < 6000 ? "Sedang" : "Santai";
  $("speedTagWrap").textContent = isCorrect ? `${speed} · Benar` : `${speed} · Belum tepat · Jawaban benar: ${currentQuestion[1]}`;
  updateStatsDisplay();
  scheduleNextStep();
}

function markAnswerButtons(selectedButton) {
  document.querySelectorAll(".answer-btn").forEach((button) => {
    button.disabled = true;
    if (button.dataset.correct === "true") button.classList.add("is-correct");
    else if (button === selectedButton) button.classList.add("is-wrong");
  });
}

function scheduleNextStep() {
  window.clearTimeout(transitionTimeout);
  transitionTimeout = window.setTimeout(finishOrNext, 900);
}

function updateStatsDisplay() {
  $("scoreVal").textContent = String(score);
  $("streakVal").textContent = String(streak);
  $("accVal").textContent = `${totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%`;
}

function finishOrNext() {
  transitionTimeout = null;
  if (totalAnswered >= QUESTIONS_PER_ROUND) showSummary();
  else nextQuestion();
}

function showSummary() {
  clearQuizTimers();
  $("sumScore").textContent = String(score);
  $("sumTotal").textContent = String(totalAnswered);
  $("sumCorrect").textContent = String(totalCorrect);
  $("sumAcc").textContent = `${totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%`;
  $("sumAvgTime").textContent = `${totalAnswered ? (totalTimeSpent / totalAnswered / 1000).toFixed(1) : "0.0"} dtk`;
  $("sumBestStreak").textContent = String(bestStreak);
  showView("summaryScreen");
}

function goHome() { showView("modeScreen"); }

function openWritingPractice() {
  writingType = document.querySelector('input[name="writingType"]:checked').value;
  $("writingTypeDescription").textContent = writingType === "hiragana"
    ? "Jenis latihan: Hiragana saja"
    : "Jenis latihan: Hiragana dan Katakana. Kanji otomatis tidak tersedia.";
  $("katakanaResultRow").hidden = writingType !== "mixed";
  $("katakanaResultRow").classList.toggle("is-hidden", writingType !== "mixed");
  $("hintPanel").hidden = true;
  $("hintPanel").classList.add("is-hidden");
  $("hintToggleBtn").setAttribute("aria-expanded", "false");
  showView("writingPracticeScreen");
  updateLocalWritingPreview();
}

function updateLocalWritingPreview() {
  const romaji = $("romajiInput").value.slice(0, 240);
  $("romajiOutput").textContent = romaji || "—";
  $("writingCheckBtn").disabled = !romaji.trim();
  $("kanjiOutput").textContent = "Konversi Kanji otomatis tidak tersedia.";

  if (!romaji.trim()) {
    $("hiraganaOutput").textContent = "—";
    $("katakanaOutput").textContent = "—";
    $("writingNotice").textContent = "Ketik kalimat Romaji untuk melihat Hiragana secara langsung.";
    $("writingNotice").className = "";
    return;
  }

  try {
    const converted = JapaneseWriting.convertRomaji(romaji);
    const kanjiResult = KanjiLookup.convert(romaji, converted.hiragana);
    $("hiraganaOutput").textContent = kanjiResult.hiragana || converted.hiragana || "—";
    $("katakanaOutput").textContent = converted.katakana || "—";
    $("kanjiOutput").textContent = kanjiResult.kanji || "Belum tersedia dalam kamus.";
    $("kanjiOutput").classList.toggle("is-unavailable", kanjiResult.status === "unavailable");
    $("kanjiMeaning").textContent = kanjiResult.meaning
      ? `Arti: ${kanjiResult.meaning}`
      : kanjiResult.status === "partial"
        ? "Kata yang belum ada di kamus tetap ditampilkan sebagai Hiragana."
        : kanjiResult.status === "ambiguous"
          ? "Pilih kandidat yang sesuai dengan konteks."
          : "";
    $("kanjiMeaning").hidden = !$("kanjiMeaning").textContent;
    $("kanjiMeaning").classList.toggle("is-hidden", !$("kanjiMeaning").textContent);
    renderKanjiCandidates(kanjiResult.candidates);
    $("writingNotice").textContent = converted.isIncomplete
      ? "Teruskan mengetik; bagian akhir masih berupa Romaji."
      : "Hiragana, Katakana, dan pencarian Kanji berjalan lokal di perangkat ini.";
    $("writingNotice").className = converted.isIncomplete ? "writing-status is-pending" : "writing-status";
  } catch {
    $("hiraganaOutput").textContent = "Konverter lokal belum siap.";
    $("katakanaOutput").textContent = "Konverter lokal belum siap.";
    $("kanjiOutput").textContent = "Kamus lokal belum siap.";
    $("kanjiCandidateList").replaceChildren();
    $("writingNotice").textContent = "Jalankan npm install di folder proyek untuk memasang WanaKana.";
    $("writingNotice").className = "writing-status is-error";
    $("writingCheckBtn").disabled = true;
  }
}

function renderKanjiCandidates(candidates) {
  const list = $("kanjiCandidateList");
  list.replaceChildren();
  list.hidden = candidates.length === 0;
  list.classList.toggle("is-hidden", candidates.length === 0);
  candidates.forEach((candidate) => {
    const item = document.createElement("li");
    const reading = document.createElement("span");
    const kanji = document.createElement("strong");
    const meaning = document.createElement("small");
    reading.textContent = candidate.reading;
    kanji.textContent = candidate.kanji;
    meaning.textContent = candidate.meaning;
    item.append(reading, kanji, meaning);
    list.append(item);
  });
}

function checkWritingAnswer() {
  const converted = JapaneseWriting.convertRomaji($("romajiInput").value);
  const expected = "わたしはにほんごをべんきょうしています";
  const isCorrect = JapaneseWriting.normalizeJapaneseAnswer(converted.hiragana) === expected;
  writingChecked += 1;
  if (isCorrect) writingCorrect += 1;

  $("writingChecked").textContent = String(writingChecked);
  $("writingCorrect").textContent = String(writingCorrect);
  $("writingAccuracy").textContent = `${Math.round((writingCorrect / writingChecked) * 100)}%`;
  $("writingNotice").textContent = isCorrect
    ? "Benar. Hiragana kalimatmu cocok dengan jawaban latihan."
    : "Belum cocok. Periksa Romaji atau buka petunjuk untuk melihat contoh jawaban.";
  $("writingNotice").className = isCorrect ? "writing-status is-success" : "writing-status is-error";
}

function bindEvents() {
  $("brandHome").addEventListener("click", (event) => { event.preventDefault(); goHome(); });
  $("soundModeBtn").addEventListener("click", () => showView("soundSetupScreen"));
  $("writingModeBtn").addEventListener("click", () => showView("writingSetupScreen"));
  $("soundSetupBack").addEventListener("click", goHome);
  $("writingSetupBack").addEventListener("click", goHome);
  $("writingPracticeBack").addEventListener("click", () => showView("writingSetupScreen"));
  $("quizBackBtn").addEventListener("click", () => showView("soundSetupScreen"));
  $("summaryHomeBtn").addEventListener("click", goHome);
  $("restartBtn").addEventListener("click", startQuiz);
  $("startQuizBtn").addEventListener("click", startQuiz);
  $("startWritingBtn").addEventListener("click", openWritingPractice);
  $("romajiInput").addEventListener("input", updateLocalWritingPreview);
  $("writingCheckBtn").addEventListener("click", checkWritingAnswer);
  $("selectAllBtn").addEventListener("click", () => { selectedGroups = new Set(Object.keys(GROUP_LABELS)); renderGroupList(); });
  $("clearAllBtn").addEventListener("click", () => { selectedGroups.clear(); renderGroupList(); });
  document.querySelectorAll(".type-btn").forEach((button) => button.addEventListener("click", () => selectType(button.dataset.type)));
  document.querySelectorAll('input[name="writingType"]').forEach((input) => input.addEventListener("change", () => {
    $("writingHiraganaOption").classList.toggle("is-selected", input.value === "hiragana" && input.checked);
    $("writingMixedOption").classList.toggle("is-selected", input.value === "mixed" && input.checked);
  }));
  $("hintToggleBtn").addEventListener("click", () => {
    const expanded = $("hintToggleBtn").getAttribute("aria-expanded") === "true";
    $("hintToggleBtn").setAttribute("aria-expanded", String(!expanded));
    $("hintToggleBtn").lastElementChild.textContent = expanded ? "＋" : "−";
    $("hintPanel").hidden = expanded;
    $("hintPanel").classList.toggle("is-hidden", expanded);
  });
}

bindEvents();
renderGroupList();


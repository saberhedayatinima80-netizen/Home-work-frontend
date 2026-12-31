/* ==========================================================================
   موتور اصلی بازی آموزشی «قهرمان جدول ضرب»
   ========================================================================== */
(function () {
  "use strict";

  const Storage = window.JadvalStorage;

  /* ------------------------------------------------------------------------
     ۱. ابزارهای تبدیل اعداد فارسی و پیام‌های تشویقی ایرانی
     ------------------------------------------------------------------------ */
  const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

  function toFa(value) {
    return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
  }

  function formatFaNumber(num) {
    const formatted = Math.round(Number(num) || 0).toLocaleString("en-US").replace(/,/g, "٬");
    return toFa(formatted);
  }

  const PRAISE_PHRASES = [
    "آفرین! دقیق و عالی بود!",
    "ایول! چه ذهن تند و تیزی داری!",
    "هزارآفرین! مثل یک قهرمان جواب دادی!",
    "عالی بود! همین‌جوری پرقدرت ادامه بده!",
    "محشر بود! خیلی خوب بلد شدی!",
    "درست زدی! باریکلا به هوش و دقتت!"
  ];

  const ENCOURAGE_PHRASES = [
    "اشکالی نداره، یادگیری همین‌جوری اتفاق می‌افته!",
    "خیلی نزدیک بودی! یه لحظه به جواب درست نگاه کن.",
    "نگران نباش قهرمان، دفعه بعد حتماً درست می‌گی!",
    "عالیه که تلاش می‌کنی؛ این ضرب رو خوب به خاطر بسپار."
  ];

  /* ------------------------------------------------------------------------
     ۲. آواتارهای کارتونی اختصاصی (برداری، رنگی و کاملاً بدون نیاز به اینترنت)
     ------------------------------------------------------------------------ */
  const AVATARS = [
    {
      id: "lion",
      label: "شیر مهربان",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#FEF3C7"/>
        <circle cx="32" cy="34" r="20" fill="#D97706"/>
        <circle cx="19" cy="21" r="6" fill="#F59E0B"/>
        <circle cx="45" cy="21" r="6" fill="#F59E0B"/>
        <circle cx="32" cy="35" r="14" fill="#FCD34D"/>
        <circle cx="27" cy="33" r="2.2" fill="#1E293B"/>
        <circle cx="37" cy="33" r="2.2" fill="#1E293B"/>
        <polygon points="32,36 29,39 35,39" fill="#B45309"/>
        <path d="M27 42 Q32 46 37 42" stroke="#92400E" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      </svg>`
    },
    {
      id: "fox",
      label: "روباه باهوش",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#FFEDD5"/>
        <polygon points="15,16 26,24 17,33" fill="#EA580C"/>
        <polygon points="49,16 38,24 47,33" fill="#EA580C"/>
        <ellipse cx="32" cy="37" rx="17" ry="14" fill="#F97316"/>
        <path d="M18 39 Q32 52 46 39 Q39 35 32 39 Q25 35 18 39 Z" fill="#FFF7ED"/>
        <circle cx="26" cy="34" r="2.2" fill="#1E293B"/>
        <circle cx="38" cy="34" r="2.2" fill="#1E293B"/>
        <circle cx="32" cy="40" r="2.4" fill="#1E293B"/>
      </svg>`
    },
    {
      id: "owl",
      label: "جغد دانا",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#EEF2FF"/>
        <ellipse cx="32" cy="36" rx="17" ry="18" fill="#4F46E5"/>
        <polygon points="19,21 25,25 18,29" fill="#4338CA"/>
        <polygon points="45,21 39,25 46,29" fill="#4338CA"/>
        <circle cx="25" cy="33" r="6.5" fill="#FFFFFF"/>
        <circle cx="39" cy="33" r="6.5" fill="#FFFFFF"/>
        <circle cx="25" cy="33" r="3" fill="#0F172A"/>
        <circle cx="39" cy="33" r="3" fill="#0F172A"/>
        <polygon points="32,37 29,42 35,42" fill="#F59E0B"/>
      </svg>`
    },
    {
      id: "panda",
      label: "پاندا شاد",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#DCFCE7"/>
        <circle cx="19" cy="20" r="6.5" fill="#1E293B"/>
        <circle cx="45" cy="20" r="6.5" fill="#1E293B"/>
        <circle cx="32" cy="35" r="17" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
        <ellipse cx="25" cy="34" rx="5" ry="6" transform="rotate(-15 25 34)" fill="#1E293B"/>
        <ellipse cx="39" cy="34" rx="5" ry="6" transform="rotate(15 39 34)" fill="#1E293B"/>
        <circle cx="26" cy="33" r="1.8" fill="#FFFFFF"/>
        <circle cx="38" cy="33" r="1.8" fill="#FFFFFF"/>
        <ellipse cx="32" cy="40" rx="3" ry="2" fill="#1E293B"/>
        <path d="M28 44 Q32 47 36 44" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "bunny",
      label: "خرگوش تیزپا",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#FCE7F3"/>
        <ellipse cx="24" cy="18" rx="4.5" ry="11" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.5"/>
        <ellipse cx="40" cy="18" rx="4.5" ry="11" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.5"/>
        <ellipse cx="24" cy="18" rx="2" ry="7" fill="#F9A8D4"/>
        <ellipse cx="40" cy="18" rx="2" ry="7" fill="#F9A8D4"/>
        <circle cx="32" cy="38" r="15" fill="#FFFFFF"/>
        <circle cx="27" cy="36" r="2.1" fill="#1E293B"/>
        <circle cx="37" cy="36" r="2.1" fill="#1E293B"/>
        <circle cx="32" cy="40" r="2" fill="#EC4899"/>
        <path d="M28 44 Q32 47 36 44" stroke="#9D174D" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "cat",
      label: "پیشی کنجکاو",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#E0F2FE"/>
        <polygon points="18,28 21,15 30,24" fill="#64748B"/>
        <polygon points="46,28 43,15 34,24" fill="#64748B"/>
        <circle cx="32" cy="36" r="16" fill="#94A3B8"/>
        <circle cx="26" cy="34" r="2.2" fill="#0F172A"/>
        <circle cx="38" cy="34" r="2.2" fill="#0F172A"/>
        <polygon points="32,37 29.5,40 34.5,40" fill="#FB7185"/>
        <path d="M16 37 L23 38 M16 41 L23 40 M48 37 L41 38 M48 41 L41 40" stroke="#334155" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "astro",
      label: "فضانورد کوچولو",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#DBEAFE"/>
        <circle cx="32" cy="34" r="18" fill="#FFFFFF" stroke="#2563EB" stroke-width="3"/>
        <rect x="20" y="25" width="24" height="16" rx="8" fill="#1E3A8A"/>
        <circle cx="27" cy="33" r="2.2" fill="#93C5FD"/>
        <circle cx="37" cy="33" r="2.2" fill="#93C5FD"/>
        <path d="M28 37 Q32 40 36 37" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>
        <circle cx="48" cy="18" r="3" fill="#F59E0B"/>
      </svg>`
    },
    {
      id: "robot",
      label: "ربات دوست‌داشتنی",
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#CCFBF1"/>
        <line x1="32" y1="12" x2="32" y2="20" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/>
        <circle cx="32" cy="12" r="3.5" fill="#F59E0B"/>
        <rect x="17" y="20" width="30" height="26" rx="8" fill="#14B8A6"/>
        <rect x="22" y="27" width="20" height="10" rx="4" fill="#0F172A"/>
        <circle cx="27" cy="32" r="2.5" fill="#34D399"/>
        <circle cx="37" cy="32" r="2.5" fill="#34D399"/>
        <rect x="26" y="40" width="12" height="2.6" rx="1.3" fill="#CCFBF1"/>
      </svg>`
    }
  ];

  function getAvatarById(id) {
    return AVATARS.find((a) => a.id === id) || AVATARS[0];
  }

  /* ------------------------------------------------------------------------
     ۳. تعریف ۱۶ مرحله آموزشی و امتحان‌های قهرمانی جدول ضرب
     ------------------------------------------------------------------------ */
  const STAGES = [
    { id: 1,  title: "جدول ضرب ۱",               subtitle: "شروع آسان و شیرین",            tables: [1],                        questionCount: 10 },
    { id: 2,  title: "جدول ضرب ۲",               subtitle: "عددهای دوتایی و زوج",          tables: [2],                        questionCount: 10 },
    { id: 3,  title: "جدول ضرب ۳",               subtitle: "سه‌تایی‌های باحال",             tables: [3],                        questionCount: 10 },
    { id: 4,  title: "جدول ضرب ۴",               subtitle: "چهارتایی‌های منظم",            tables: [4],                        questionCount: 10 },
    { id: 5,  title: "جدول ضرب ۵",               subtitle: "پنج‌تایی‌های سریع",            tables: [5],                        questionCount: 10 },
    { id: 6,  title: "جدول ضرب ۶",               subtitle: "شش‌تایی‌های پرانرژی",          tables: [6],                        questionCount: 10 },
    { id: 7,  title: "جدول ضرب ۷",               subtitle: "هفت‌تایی‌های قهرمان",          tables: [7],                        questionCount: 10 },
    { id: 8,  title: "جدول ضرب ۸",               subtitle: "هشت‌تایی‌های دقیق",            tables: [8],                        questionCount: 10 },
    { id: 9,  title: "جدول ضرب ۹",               subtitle: "راز جدول نُه",                  tables: [9],                        questionCount: 10 },
    { id: 10, title: "جدول ضرب ۱۰",              subtitle: "ده‌تایی‌های طلایی",            tables: [10],                       questionCount: 10 },
    { id: 11, title: "چالش ترکیبی ۱ تا ۵",       subtitle: "مرور نیمه اول جدول",           tables: [1, 2, 3, 4, 5],            questionCount: 10 },
    { id: 12, title: "چالش ترکیبی ۶ تا ۱۰",      subtitle: "مرور نیمه دوم جدول",           tables: [6, 7, 8, 9, 10],           questionCount: 10 },
    { id: 13, title: "امتحان قهرمانی ۱ (برنزی)", subtitle: "چالش جامع جدول‌ها • ۱۲ سؤال",   tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], minMultiplier: 2, questionCount: 12, isChampionship: true },
    { id: 14, title: "امتحان قهرمانی ۲ (نقره‌ای)", subtitle: "ضرب‌های پرچالش ۳ تا ۹ • ۱۵ سؤال • ⏱ ۲ دقیقه", tables: [3, 4, 5, 6, 7, 8, 9], minMultiplier: 2, questionCount: 15, timeLimitSeconds: 120, isChampionship: true },
    { id: 15, title: "امتحان قهرمانی ۳ (طلایی)",  subtitle: "ضرب‌های سخت ۶ تا ۹ • ۱۵ سؤال • ⏱ ۱:۴۵", tables: [6, 7, 8, 9], minMultiplier: 3, questionCount: 15, timeLimitSeconds: 105, isChampionship: true },
    { id: 16, title: "امتحان قهرمانی ۴ (جام الماس)", subtitle: "آزمون نهایی قهرمانان • ۲۰ سؤال • ⏱ ۲ دقیقه", tables: [3, 4, 5, 6, 7, 8, 9], minMultiplier: 3, questionCount: 20, timeLimitSeconds: 120, isChampionship: true }
  ];

  const MAX_STARS = STAGES.length * 3;

  function getStudentRank(totalStars) {
    if (totalStars >= 42) return "استاد بزرگ جدول ضرب";
    if (totalStars >= 30) return "قهرمان الماسی ریاضی";
    if (totalStars >= 18) return "قهرمان طلایی ریاضی";
    if (totalStars >= 8)  return "کاوشگر باهوش ضرب";
    if (totalStars >= 3)  return "شاگرد پرتلاش";
    return "تازه‌وارد پرانرژی";
  }

  /* ------------------------------------------------------------------------
     ۴. افکت‌های صوتی لطیف با وب‌اودیو (بدون فایل بیرونی)
     ------------------------------------------------------------------------ */
  const SoundEngine = {
    ctx: null,
    enabled: true,

    _ensureContext() {
      if (!this.enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    _tone(freq, startOffset, duration, type, volume) {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(volume || 0.12, ctx.currentTime + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + duration + 0.02);
    },

    playCorrect(streak) {
      const boost = Math.min(streak, 5) * 28;
      this._tone(523 + boost, 0, 0.14, "triangle", 0.14);
      this._tone(659 + boost, 0.09, 0.18, "triangle", 0.14);
    },

    playWrong() {
      this._tone(270, 0, 0.16, "sine", 0.1);
      this._tone(220, 0.12, 0.2, "sine", 0.1);
    },

    playWin() {
      this._tone(523, 0, 0.14, "triangle", 0.14);
      this._tone(659, 0.11, 0.14, "triangle", 0.14);
      this._tone(784, 0.22, 0.18, "triangle", 0.15);
      this._tone(1046, 0.34, 0.34, "triangle", 0.15);
    }
  };

  /* ------------------------------------------------------------------------
     ۵. تولید سؤال‌ها و گزینه‌های هوشمند
     ------------------------------------------------------------------------ */
  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function generateDistractors(a, b) {
    const correct = a * b;
    const candidates = new Set();

    const offsets = [a, -a, b, -b, 1, -1, 2, -2, a + 1, b - 1, 10, -10];
    for (const diff of shuffle(offsets)) {
      const val = correct + diff;
      if (val > 0 && val !== correct) {
        candidates.add(val);
      }
      if (candidates.size >= 3) break;
    }

    let fallback = 1;
    while (candidates.size < 3) {
      const val = correct + fallback;
      if (val > 0 && val !== correct) candidates.add(val);
      fallback += 1;
    }

    return shuffle([correct, ...Array.from(candidates).slice(0, 3)]);
  }

  function buildStageQuestions(stage) {
    const pool = [];
    if (stage.tables.length === 1) {
      const base = stage.tables[0];
      for (let b = 1; b <= 10; b++) {
        pool.push({ a: base, b });
      }
      return shuffle(pool).slice(0, stage.questionCount).map((q) => ({
        a: q.a,
        b: q.b,
        answer: q.a * q.b,
        options: generateDistractors(q.a, q.b)
      }));
    }

    const seen = new Set();
    const minB = stage.minMultiplier || 1;
    let guard = 0;
    while (pool.length < stage.questionCount && guard < 400) {
      guard++;
      const a = stage.tables[Math.floor(Math.random() * stage.tables.length)];
      const b = minB + Math.floor(Math.random() * (10 - minB + 1));
      const key = a + "x" + b;
      if (!seen.has(key)) {
        seen.add(key);
        pool.push({
          a,
          b,
          answer: a * b,
          options: generateDistractors(a, b)
        });
      }
    }
    return pool;
  }

  function buildReviewQuestions(student) {
    const mistakes = Object.values(student.factMistakes || {})
      .sort((x, y) => (y.wrongCount || 0) - (x.wrongCount || 0));

    const questions = mistakes.slice(0, 8).map((m) => ({
      a: m.a,
      b: m.b,
      answer: m.a * m.b,
      options: generateDistractors(m.a, m.b)
    }));

    // اگر تعداد اشتباه‌ها کم بود، با چند ضرب تمرینی تکمیل می‌کنیم تا دست‌کم ۵ سؤال باشد
    const seen = new Set(questions.map((q) => q.a + "x" + q.b));
    let guard = 0;
    while (questions.length < Math.min(6, Math.max(questions.length, 5)) && guard < 100) {
      guard++;
      const base = mistakes[0] ? mistakes[0].a : 2 + Math.floor(Math.random() * 8);
      const b = 1 + Math.floor(Math.random() * 10);
      const key = base + "x" + b;
      if (!seen.has(key)) {
        seen.add(key);
        questions.push({
          a: base,
          b,
          answer: base * b,
          options: generateDistractors(base, b)
        });
      }
    }
    return shuffle(questions);
  }

  /* ------------------------------------------------------------------------
     ۶. وضعیت برنامه و مراجع عناصر صفحه
     ------------------------------------------------------------------------ */
  const AppState = {
    currentView: "login",
    selectedAvatarId: AVATARS[0].id,
    activeStudent: null,
    pendingDeleteId: null,
    refTableNum: 2,
    refMultiplier: 3,
    session: null,
    lastSessionSummary: null,
    activeReportData: null,
    autoAdvanceTimer: null,
    countdownInterval: null,
    toastTimer: null
  };

  const els = {
    confettiLayer: document.getElementById("confettiLayer"),
    toast: document.getElementById("toast"),
    appHeader: document.getElementById("appHeader"),
    headerAvatar: document.getElementById("headerAvatar"),
    headerName: document.getElementById("headerName"),
    headerRank: document.getElementById("headerRank"),
    headerStars: document.getElementById("headerStars"),
    headerScore: document.getElementById("headerScore"),
    navBtns: document.querySelectorAll(".nav-btn"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundIcon: document.getElementById("soundIcon"),
    soundLabel: document.getElementById("soundLabel"),
    switchStudentBtn: document.getElementById("switchStudentBtn"),

    views: {
      login: document.getElementById("view-login"),
      stages: document.getElementById("view-stages"),
      play: document.getElementById("view-play"),
      result: document.getElementById("view-result"),
      dashboard: document.getElementById("view-dashboard"),
      reference: document.getElementById("view-reference")
    },

    // ورود
    savedProfilesCard: document.getElementById("savedProfilesCard"),
    createProfileCard: document.getElementById("createProfileCard"),
    savedProfilesCount: document.getElementById("savedProfilesCount"),
    profilesList: document.getElementById("profilesList"),
    createProfileForm: document.getElementById("createProfileForm"),
    studentNameInput: document.getElementById("studentNameInput"),
    nameError: document.getElementById("nameError"),
    avatarPicker: document.getElementById("avatarPicker"),

    // مراحل
    stagesTitle: document.getElementById("stagesTitle"),
    stagesSubtitle: document.getElementById("stagesSubtitle"),
    continueNextBtn: document.getElementById("continueNextBtn"),
    quickReviewBtn: document.getElementById("quickReviewBtn"),
    quickReviewCount: document.getElementById("quickReviewCount"),
    overallStagesLabel: document.getElementById("overallStagesLabel"),
    overallProgressBar: document.getElementById("overallProgressBar"),
    overallProgressFill: document.getElementById("overallProgressFill"),
    bannerStars: document.getElementById("bannerStars"),
    bannerAccuracy: document.getElementById("bannerAccuracy"),
    stagesGrid: document.getElementById("stagesGrid"),

    // بازی
    exitPlayBtn: document.getElementById("exitPlayBtn"),
    playStageTitle: document.getElementById("playStageTitle"),
    playQuestionCounter: document.getElementById("playQuestionCounter"),
    streakBadge: document.getElementById("streakBadge"),
    streakText: document.getElementById("streakText"),
    timerPill: document.getElementById("timerPill"),
    timerValue: document.getElementById("timerValue"),
    roundScoreValue: document.getElementById("roundScoreValue"),
    playProgressBar: document.getElementById("playProgressBar"),
    playProgressFill: document.getElementById("playProgressFill"),
    questionTag: document.getElementById("questionTag"),
    visualHintBtn: document.getElementById("visualHintBtn"),
    equationText: document.getElementById("equationText"),
    floatingPoints: document.getElementById("floatingPoints"),
    visualHintPanel: document.getElementById("visualHintPanel"),
    visualHintBreakdown: document.getElementById("visualHintBreakdown"),
    visualHintCaption: document.getElementById("visualHintCaption"),
    visualHintDots: document.getElementById("visualHintDots"),
    answersGrid: document.getElementById("answersGrid"),
    feedbackBox: document.getElementById("feedbackBox"),
    feedbackIcon: document.getElementById("feedbackIcon"),
    feedbackTitle: document.getElementById("feedbackTitle"),
    feedbackMessage: document.getElementById("feedbackMessage"),
    nextQuestionBtn: document.getElementById("nextQuestionBtn"),

    // نتیجه
    resultStars: document.getElementById("resultStars"),
    resultTitle: document.getElementById("resultTitle"),
    resultSubtitle: document.getElementById("resultSubtitle"),
    oneStarNotice: document.getElementById("oneStarNotice"),
    timeResultBanner: document.getElementById("timeResultBanner"),
    timeResultText: document.getElementById("timeResultText"),
    unlockBanner: document.getElementById("unlockBanner"),
    unlockBannerText: document.getElementById("unlockBannerText"),
    resScore: document.getElementById("resScore"),
    resCorrect: document.getElementById("resCorrect"),
    resWrong: document.getElementById("resWrong"),
    resAccuracy: document.getElementById("resAccuracy"),
    resultMistakesBox: document.getElementById("resultMistakesBox"),
    resultMistakesList: document.getElementById("resultMistakesList"),
    resultNextStageBtn: document.getElementById("resultNextStageBtn"),
    resultReportCardBtn: document.getElementById("resultReportCardBtn"),
    resultReplayBtn: document.getElementById("resultReplayBtn"),
    resultStagesBtn: document.getElementById("resultStagesBtn"),

    // داشبورد
    dashboardSubtitle: document.getElementById("dashboardSubtitle"),
    dashReportCardBtn: document.getElementById("dashReportCardBtn"),
    dashboardBackBtn: document.getElementById("dashboardBackBtn"),
    dashCompletedStages: document.getElementById("dashCompletedStages"),
    dashStagesHint: document.getElementById("dashStagesHint"),
    dashTotalStars: document.getElementById("dashTotalStars"),
    dashStarsHint: document.getElementById("dashStarsHint"),
    dashTotalScore: document.getElementById("dashTotalScore"),
    dashRankHint: document.getElementById("dashRankHint"),
    dashAccuracy: document.getElementById("dashAccuracy"),
    dashAnswersSplit: document.getElementById("dashAnswersSplit"),
    tableMasteryList: document.getElementById("tableMasteryList"),
    strongTablesList: document.getElementById("strongTablesList"),
    needsPracticeList: document.getElementById("needsPracticeList"),
    dashStartReviewBtn: document.getElementById("dashStartReviewBtn"),

    // جدول آموزشی
    refNumberTabs: document.getElementById("refNumberTabs"),
    refTableHeading: document.getElementById("refTableHeading"),
    refFactsGrid: document.getElementById("refFactsGrid"),
    refVisualDesc: document.getElementById("refVisualDesc"),
    refVisualEquation: document.getElementById("refVisualEquation"),
    refVisualDots: document.getElementById("refVisualDots"),
    refPracticeBtn: document.getElementById("refPracticeBtn"),

    // مودال حذف
    confirmModal: document.getElementById("confirmModal"),
    modalMessage: document.getElementById("modalMessage"),
    modalCancelBtn: document.getElementById("modalCancelBtn"),
    modalConfirmBtn: document.getElementById("modalConfirmBtn"),

    // مودال کارنامه دانش‌آموز
    reportCardModal: document.getElementById("reportCardModal"),
    reportCardSheet: document.getElementById("reportCardSheet"),
    reportCardDate: document.getElementById("reportCardDate"),
    reportGradeStamp: document.getElementById("reportGradeStamp"),
    reportAvatar: document.getElementById("reportAvatar"),
    reportStudentName: document.getElementById("reportStudentName"),
    reportStudentRank: document.getElementById("reportStudentRank"),
    reportStageSection: document.getElementById("reportStageSection"),
    reportStageHeading: document.getElementById("reportStageHeading"),
    reportStageName: document.getElementById("reportStageName"),
    reportStageStars: document.getElementById("reportStageStars"),
    reportStageScore: document.getElementById("reportStageScore"),
    reportStageAccuracy: document.getElementById("reportStageAccuracy"),
    reportTotalStages: document.getElementById("reportTotalStages"),
    reportTotalStars: document.getElementById("reportTotalStars"),
    reportTotalScore: document.getElementById("reportTotalScore"),
    reportTotalAccuracy: document.getElementById("reportTotalAccuracy"),
    reportStrongTables: document.getElementById("reportStrongTables"),
    reportWeakTables: document.getElementById("reportWeakTables"),
    downloadReportBtn: document.getElementById("downloadReportBtn"),
    shareReportBtn: document.getElementById("shareReportBtn"),
    closeReportBtn: document.getElementById("closeReportBtn")
  };

  /* ------------------------------------------------------------------------
     ۷. ابزارهای نمایش بصری (نوتیفیکیشن، نقطه‌های آموزشی، جشن)
     ------------------------------------------------------------------------ */
  function showToast(message) {
    clearTimeout(AppState.toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    AppState.toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  function renderDotMatrix(container, rows, cols, showGroupLabels) {
    const palette = ["#4f46e5", "#0d9488", "#d97706", "#e11d48", "#2563eb", "#16a34a"];
    container.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "dot-row";
      const color = palette[r % palette.length];
      for (let c = 0; c < cols; c++) {
        const dot = document.createElement("span");
        dot.className = "dot-unit";
        dot.style.backgroundColor = color;
        rowEl.appendChild(dot);
      }
      if (showGroupLabels) {
        const groupEl = document.createElement("div");
        groupEl.className = "dot-row-group";
        const labelEl = document.createElement("span");
        labelEl.className = "dot-row-label";
        labelEl.textContent = `دسته ${toFa(r + 1)}`;
        groupEl.appendChild(labelEl);
        groupEl.appendChild(rowEl);
        fragment.appendChild(groupEl);
      } else {
        fragment.appendChild(rowEl);
      }
    }
    container.appendChild(fragment);
  }

  function launchConfetti(count) {
    const colors = ["#4338ca", "#f59e0b", "#10b981", "#ec4899", "#06b6d4", "#f97316"];
    els.confettiLayer.innerHTML = "";
    const total = count || 28;
    for (let i = 0; i < total; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 260 + "ms";
      piece.style.animationDuration = 1100 + Math.random() * 650 + "ms";
      els.confettiLayer.appendChild(piece);
    }
    setTimeout(() => {
      els.confettiLayer.innerHTML = "";
    }, 2100);
  }

  function isStageUnlocked(student, stageId) {
    if (stageId === 1) return true;
    const prev = student.stages[stageId - 1];
    return Boolean(prev && prev.completed);
  }

  function getNextPlayableStage(student) {
    for (const stage of STAGES) {
      const info = student.stages[stage.id];
      if (!info || !info.completed) {
        return stage;
      }
    }
    return STAGES[STAGES.length - 1];
  }

  /* ------------------------------------------------------------------------
     ۸. مدیریت نمایش صفحه‌ها و هدر
     ------------------------------------------------------------------------ */
  function formatClockFa(totalSeconds) {
    const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    const mm = String(mins).padStart(2, "0");
    const ss = String(secs).padStart(2, "0");
    return toFa(`${mm}:${ss}`);
  }

  function stopStageTimer() {
    if (AppState.countdownInterval) {
      clearInterval(AppState.countdownInterval);
      AppState.countdownInterval = null;
    }
  }

  function updateTimerDisplay() {
    const session = AppState.session;
    if (!session || !session.timeLimitSeconds) return;
    els.timerValue.textContent = formatClockFa(session.remainingSeconds);
    els.timerPill.classList.toggle("is-urgent", session.remainingSeconds <= 10);
    els.timerPill.classList.toggle(
      "is-warning",
      session.remainingSeconds > 10 && session.remainingSeconds <= 30
    );
  }

  function startStageTimer() {
    stopStageTimer();
    const session = AppState.session;
    if (!session || !session.timeLimitSeconds) {
      els.timerPill.hidden = true;
      return;
    }
    els.timerPill.hidden = false;
    updateTimerDisplay();
    AppState.countdownInterval = setInterval(() => {
      if (AppState.currentView !== "play" || !AppState.session || AppState.session.answered) {
        return;
      }
      AppState.session.remainingSeconds -= 1;
      if (AppState.session.remainingSeconds <= 0) {
        AppState.session.remainingSeconds = 0;
        AppState.session.timedOut = true;
        updateTimerDisplay();
        stopStageTimer();
        SoundEngine.playWrong();
        finishSession();
        return;
      }
      updateTimerDisplay();
    }, 1000);
  }

  function showView(viewName) {
    clearTimeout(AppState.autoAdvanceTimer);
    if (viewName !== "play") {
      stopStageTimer();
    }
    AppState.currentView = viewName;

    for (const [key, section] of Object.entries(els.views)) {
      const active = key === viewName;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
    }

    const showHeader = viewName !== "login" && Boolean(AppState.activeStudent);
    els.appHeader.hidden = !showHeader;

    els.navBtns.forEach((btn) => {
      const navTarget = btn.getAttribute("data-nav");
      const isMatch =
        navTarget === viewName ||
        (navTarget === "stages" && (viewName === "play" || viewName === "result"));
      btn.classList.toggle("is-active", isMatch);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateHeader() {
    const student = AppState.activeStudent;
    if (!student) return;

    const avatar = getAvatarById(student.avatarId);
    els.headerAvatar.innerHTML = avatar.svg;
    els.headerName.textContent = student.name;
    els.headerRank.textContent = getStudentRank(student.totalStars);
    els.headerStars.textContent = toFa(student.totalStars);
    els.headerScore.textContent = formatFaNumber(student.totalScore);

    SoundEngine.enabled = student.soundEnabled !== false;
    els.soundToggleBtn.setAttribute("aria-pressed", String(SoundEngine.enabled));
    els.soundIcon.textContent = SoundEngine.enabled ? "🔊" : "🔇";
    els.soundLabel.textContent = SoundEngine.enabled ? "صدا روشن" : "صدا خاموش";
  }

  /* ------------------------------------------------------------------------
     ۹. صفحه ورود و انتخاب پروفایل
     ------------------------------------------------------------------------ */
  function renderAvatarPicker() {
    els.avatarPicker.innerHTML = "";
    for (const av of AVATARS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "avatar-option" + (av.id === AppState.selectedAvatarId ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(av.id === AppState.selectedAvatarId));
      btn.dataset.avatarId = av.id;
      btn.innerHTML = `${av.svg}<span>${av.label}</span>`;
      btn.addEventListener("click", () => {
        AppState.selectedAvatarId = av.id;
        renderAvatarPicker();
      });
      els.avatarPicker.appendChild(btn);
    }
  }

  function renderLoginView() {
    const students = Storage.listStudents();
    const hasStudents = students.length > 0;

    els.savedProfilesCard.hidden = !hasStudents;
    els.createProfileCard.className = hasStudents
      ? "col-12 lg-col-7 card card-elevated create-profile-card"
      : "col-12 lg-col-8 lg-offset-2 card card-elevated create-profile-card";

    if (hasStudents) {
      els.savedProfilesCount.textContent = `${toFa(students.length)} نفر`;
      els.profilesList.innerHTML = "";

      for (const stu of students) {
        const completedCount = Object.values(stu.stages).filter((s) => s.completed).length;
        const avatar = getAvatarById(stu.avatarId);

        const item = document.createElement("div");
        item.className = "profile-item";

        const selectBtn = document.createElement("button");
        selectBtn.type = "button";
        selectBtn.className = "profile-select-btn";
        selectBtn.innerHTML = `
          <span class="avatar-chip" aria-hidden="true">${avatar.svg}</span>
          <span class="profile-meta">
            <strong>${escapeHtml(stu.name)}</strong>
            <span>${toFa(completedCount)} از ${toFa(STAGES.length)} مرحله • ${toFa(stu.totalStars)} ستاره • ${formatFaNumber(stu.totalScore)} امتیاز</span>
          </span>
        `;
        selectBtn.addEventListener("click", () => {
          loginAsStudent(stu.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "profile-delete-btn";
        deleteBtn.setAttribute("aria-label", `حذف پروفایل ${stu.name}`);
        deleteBtn.title = "حذف پروفایل";
        deleteBtn.textContent = "🗑️";
        deleteBtn.addEventListener("click", () => openDeleteModal(stu));

        item.appendChild(selectBtn);
        item.appendChild(deleteBtn);
        els.profilesList.appendChild(item);
      }
    }

    renderAvatarPicker();
    showView("login");
  }

  function loginAsStudent(studentId) {
    const student = Storage.setActiveStudent(studentId);
    if (!student) return;
    AppState.activeStudent = student;
    updateHeader();
    renderStagesView();
    showToast(`خوش اومدی ${student.name}! آماده بازی هستی؟`);
  }

  function openDeleteModal(student) {
    AppState.pendingDeleteId = student.id;
    els.modalMessage.textContent = `آیا مطمئنی می‌خوای پروفایل «${student.name}» و همه امتیازهاش رو از این دستگاه پاک کنی؟`;
    els.confirmModal.hidden = false;
  }

  function closeDeleteModal() {
    AppState.pendingDeleteId = null;
    els.confirmModal.hidden = true;
  }

  /* ------------------------------------------------------------------------
     ۱۰. صفحه انتخاب مراحل
     ------------------------------------------------------------------------ */
  function renderStagesView() {
    const student = Storage.getStudent(AppState.activeStudent.id);
    AppState.activeStudent = student;
    updateHeader();

    const completedCount = STAGES.filter((s) => student.stages[s.id]?.completed).length;
    const pct = Math.round((completedCount / STAGES.length) * 100);
    const totalAns = student.correctAnswers + student.wrongAnswers;
    const accuracy = totalAns > 0 ? Math.round((student.correctAnswers / totalAns) * 100) : 0;
    const nextStage = getNextPlayableStage(student);
    const mistakesCount = Object.keys(student.factMistakes || {}).length;

    els.stagesTitle.textContent = `سلام ${student.name}! آماده چالش امروز هستی؟`;
    els.stagesSubtitle.textContent =
      completedCount === STAGES.length
        ? "فوق‌العاده‌ای! همه مراحل جدول ضرب رو با موفقیت فتح کردی. می‌تونی امتیازت رو بهتر کنی!"
        : `الان نوبت «${nextStage.title}» هست. هر مرحله رو با ستاره پشت سر بذار تا مرحله بعدی باز بشه.`;

    els.overallStagesLabel.textContent = `${toFa(completedCount)} از ${toFa(STAGES.length)} مرحله`;
    els.overallProgressBar.setAttribute("aria-valuenow", String(pct));
    els.overallProgressFill.style.width = pct + "%";
    els.bannerStars.textContent = `${toFa(student.totalStars)} از ${toFa(MAX_STARS)}`;
    els.bannerAccuracy.textContent = `${toFa(accuracy)}٪`;

    els.continueNextBtn.querySelector("span").textContent =
      completedCount === 0 ? "شروع مرحله ۱" : `ادامه: ${nextStage.title}`;
    els.continueNextBtn.onclick = () => startStage(nextStage.id);

    if (mistakesCount > 0) {
      els.quickReviewBtn.hidden = false;
      els.quickReviewCount.textContent = toFa(mistakesCount);
    } else {
      els.quickReviewBtn.hidden = true;
    }

    // رندر کارت‌های مراحل در شبکه ۱۲ ستونه (موبایل: ۱۲، موبایل بزرگ: ۶، تبلت: ۴، دسکتاپ: ۳)
    els.stagesGrid.innerHTML = "";
    for (const stage of STAGES) {
      const unlocked = isStageUnlocked(student, stage.id);
      const record = student.stages[stage.id] || null;
      const completed = Boolean(record && record.completed);
      const isCurrent = unlocked && !completed && stage.id === nextStage.id;
      const bestStars = record ? record.bestStars : 0;

      const card = document.createElement("article");
      card.className =
        "col-12 sm-col-6 md-col-4 lg-col-3 stage-card " +
        (stage.isChampionship ? "is-championship " : "") +
        (completed ? "is-completed" : unlocked ? (isCurrent ? "is-current is-open" : "is-open") : "is-locked");

      const statusChipClass = completed
        ? "stage-status-chip--done"
        : unlocked
          ? "stage-status-chip--open"
          : "stage-status-chip--locked";
      const statusChipText = completed ? "تکمیل‌شده" : isCurrent ? "مرحله فعلی" : unlocked ? "آماده بازی" : "قفل";

      let starsHtml = "";
      for (let i = 1; i <= 3; i++) {
        starsHtml += `<span class="${i <= bestStars ? "star-on" : "star-off"}" aria-hidden="true">★</span>`;
      }

      const badgeLabel = stage.isChampionship ? `🏆 ${toFa(stage.id)}` : toFa(stage.id);

      const needsRetry = completed && bestStars === 1;
      const actionBtnClass = needsRetry ? "btn-warm" : completed ? "btn-soft" : "btn-primary";
      const retryHintHtml = needsRetry
        ? `<p class="stage-retry-hint">💡 ۱ ستاره گرفتی؛ بهتره دوباره این مرحله رو انجام بدی</p>`
        : "";

      card.innerHTML = `
        <div class="stage-top">
          <span class="stage-num-badge">${badgeLabel}</span>
          <span class="stage-status-chip ${statusChipClass}">${statusChipText}</span>
        </div>
        <div class="stage-body">
          <h3 class="text-h3">${stage.title}</h3>
          <p class="text-sm text-muted">${stage.subtitle}</p>
          <div class="stage-stars" aria-label="${toFa(bestStars)} ستاره از ۳">${starsHtml}</div>
        </div>
        <div class="stage-foot">
          ${
            unlocked
              ? `${retryHintHtml}<button type="button" class="btn ${actionBtnClass} btn-sm btn-block stage-play-btn">
                  <span>${completed ? "تکرار مرحله" : "شروع مرحله"}</span>
                  <span aria-hidden="true">${completed ? "🔄" : "▶"}</span>
                </button>`
              : `<p class="stage-lock-hint">🔒 با گرفتن حداقل ۱ ستاره در مرحله ${toFa(stage.id - 1)} باز می‌شود</p>`
          }
        </div>
      `;

      const playBtn = card.querySelector(".stage-play-btn");
      if (playBtn) {
        playBtn.addEventListener("click", () => startStage(stage.id));
      }

      els.stagesGrid.appendChild(card);
    }

    showView("stages");
  }

  /* ------------------------------------------------------------------------
     ۱۱. اجرای بازی و حل تمرین‌ها
     ------------------------------------------------------------------------ */
  function startStage(stageId) {
    const stage = STAGES.find((s) => s.id === stageId);
    if (!stage) return;
    if (!isStageUnlocked(AppState.activeStudent, stage.id)) {
      showToast("ابتدا مرحله قبلی را با موفقیت به پایان برسان!");
      return;
    }

    AppState.session = {
      stageId: stage.id,
      stageTitle: stage.title,
      isReviewMode: false,
      isChampionship: Boolean(stage.isChampionship),
      timeLimitSeconds: stage.timeLimitSeconds || 0,
      remainingSeconds: stage.timeLimitSeconds || 0,
      timedOut: false,
      questions: buildStageQuestions(stage),
      index: 0,
      roundScore: 0,
      streak: 0,
      correctCount: 0,
      wrongCount: 0,
      logs: [],
      answered: false
    };

    showView("play");
    renderCurrentQuestion();
    startStageTimer();
  }

  function startReviewSession() {
    const student = Storage.getStudent(AppState.activeStudent.id);
    const questions = buildReviewQuestions(student);
    if (questions.length === 0) {
      showToast("آفرین! هیچ تمرین اشتباهی برای مرور نداری.");
      return;
    }

    AppState.session = {
      stageId: null,
      stageTitle: "تمرین رفع اشکال",
      isReviewMode: true,
      timeLimitSeconds: 0,
      remainingSeconds: 0,
      timedOut: false,
      questions,
      index: 0,
      roundScore: 0,
      streak: 0,
      correctCount: 0,
      wrongCount: 0,
      logs: [],
      answered: false
    };

    els.timerPill.hidden = true;
    showView("play");
    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    const session = AppState.session;
    if (!session) return;

    clearTimeout(AppState.autoAdvanceTimer);
    session.answered = false;

    const q = session.questions[session.index];
    const total = session.questions.length;
    const progressPct = Math.round((session.index / total) * 100);

    els.playStageTitle.textContent = session.stageTitle;
    els.playQuestionCounter.textContent = `سؤال ${toFa(session.index + 1)} از ${toFa(total)}`;
    els.roundScoreValue.textContent = formatFaNumber(session.roundScore);
    els.playProgressBar.setAttribute("aria-valuenow", String(progressPct));
    els.playProgressFill.style.width = progressPct + "%";

    if (session.streak >= 2) {
      els.streakBadge.hidden = false;
      els.streakText.textContent = `${toFa(session.streak)} پاسخ پشت‌سرهم`;
    } else {
      els.streakBadge.hidden = true;
    }

    els.questionTag.textContent = session.isReviewMode
      ? "تمرین مرور اشتباه‌ها"
      : session.isChampionship
        ? "🏆 امتحان قهرمانی"
        : `جدول ضرب ${toFa(q.a)}`;
    els.equationText.textContent = `${toFa(q.a)} × ${toFa(q.b)} = ؟`;
    els.floatingPoints.classList.remove("is-popping");
    els.floatingPoints.textContent = "";

    // پنهان کردن راهنمای تصویری و بازخورد قبلی
    els.visualHintPanel.hidden = true;
    els.feedbackBox.hidden = true;
    els.feedbackBox.className = "feedback-box";
    els.nextQuestionBtn.hidden = true;

    // ساخت گزینه‌های پاسخ
    els.answersGrid.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.dataset.value = String(opt);
      btn.dataset.index = String(idx);
      btn.textContent = toFa(opt);
      btn.addEventListener("click", () => handleAnswer(opt, btn));
      els.answersGrid.appendChild(btn);
    });
  }

  function handleAnswer(selectedValue, clickedBtn) {
    const session = AppState.session;
    if (!session || session.answered) return;
    session.answered = true;

    const q = session.questions[session.index];
    const isCorrect = selectedValue === q.answer;
    const allBtns = Array.from(els.answersGrid.querySelectorAll(".answer-btn"));

    allBtns.forEach((btn) => {
      btn.disabled = true;
      const val = Number(btn.dataset.value);
      if (val === q.answer) {
        btn.classList.add("is-correct");
      } else if (btn === clickedBtn && !isCorrect) {
        btn.classList.add("is-wrong");
      } else {
        btn.classList.add("is-dimmed");
      }
    });

    session.logs.push({
      a: q.a,
      b: q.b,
      answer: q.answer,
      selected: selectedValue,
      isCorrect
    });

    els.equationText.textContent = `${toFa(q.a)} × ${toFa(q.b)} = ${toFa(q.answer)}`;

    if (isCorrect) {
      session.correctCount += 1;
      session.streak += 1;
      const bonus = session.streak >= 3 ? 5 : 0;
      const earned = 10 + bonus;
      session.roundScore += earned;
      els.roundScoreValue.textContent = formatFaNumber(session.roundScore);

      if (session.streak >= 2) {
        els.streakBadge.hidden = false;
        els.streakText.textContent = `${toFa(session.streak)} پاسخ پشت‌سرهم`;
      }

      els.floatingPoints.textContent = `+${toFa(earned)} امتیاز`;
      els.floatingPoints.classList.remove("is-popping");
      void els.floatingPoints.offsetWidth;
      els.floatingPoints.classList.add("is-popping");

      SoundEngine.playCorrect(session.streak);

      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      els.feedbackBox.className = "feedback-box is-correct";
      els.feedbackIcon.textContent = "🎉";
      els.feedbackTitle.textContent = praise;
      els.feedbackMessage.textContent =
        bonus > 0
          ? `${toFa(earned)} امتیاز گرفتی (شامل ۵ امتیاز جایزه پاسخ‌های پشت‌سرهم!)`
          : `${toFa(earned)} امتیاز به حسابت اضافه شد.`;
      els.feedbackBox.hidden = false;
      els.nextQuestionBtn.hidden = true;

      AppState.autoAdvanceTimer = setTimeout(advanceQuestion, 950);
    } else {
      session.wrongCount += 1;
      session.streak = 0;
      els.streakBadge.hidden = true;
      SoundEngine.playWrong();

      const enc = ENCOURAGE_PHRASES[Math.floor(Math.random() * ENCOURAGE_PHRASES.length)];
      els.feedbackBox.className = "feedback-box is-wrong";
      els.feedbackIcon.textContent = "💡";
      els.feedbackTitle.textContent = `پاسخ درست ${toFa(q.answer)} است (${toFa(q.a)} × ${toFa(q.b)} = ${toFa(q.answer)})`;
      els.feedbackMessage.textContent = enc;
      els.feedbackBox.hidden = false;
      els.nextQuestionBtn.hidden = false;
      els.nextQuestionBtn.focus();
    }
  }

  function advanceQuestion() {
    const session = AppState.session;
    if (!session) return;

    session.index += 1;
    if (session.index < session.questions.length) {
      renderCurrentQuestion();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    stopStageTimer();
    const session = AppState.session;
    if (!session) return;

    const total = session.questions.length;
    const accuracy = Math.round((session.correctCount / total) * 100);
    let starsEarned = 0;
    if (accuracy >= 95) starsEarned = 3;
    else if (accuracy >= 80) starsEarned = 2;
    else if (accuracy >= 60) starsEarned = 1;

    const result = Storage.recordStageResult(AppState.activeStudent.id, {
      stageId: session.stageId,
      isReviewMode: session.isReviewMode,
      roundScore: session.roundScore,
      correctCount: session.correctCount,
      wrongCount: session.wrongCount,
      starsEarned,
      accuracy,
      questionLogs: session.logs
    });

    if (result && result.student) {
      AppState.activeStudent = result.student;
      updateHeader();
    }

    const isFinalStage = Boolean(!session.isReviewMode && session.stageId === STAGES.length);
    AppState.lastSessionSummary = {
      stageTitle: session.stageTitle,
      starsEarned,
      roundScore: session.roundScore,
      correctCount: session.correctCount,
      wrongCount: session.wrongCount,
      accuracy,
      isReviewMode: Boolean(session.isReviewMode),
      isChampionship: Boolean(session.isChampionship),
      isFinalStage
    };

    if (isFinalStage && starsEarned >= 1) {
      showToast("کارنامه نهایی قهرمانی آماده است! روی «کارنامه برای ارسال به معلم» بزن.");
    }

    // رندر صفحه نتیجه
    els.resultStars.innerHTML = "";
    for (let i = 1; i <= 3; i++) {
      const span = document.createElement("span");
      span.className = "result-star " + (i <= starsEarned ? "star-on" : "star-off");
      span.textContent = "★";
      els.resultStars.appendChild(span);
    }

    els.oneStarNotice.hidden = starsEarned !== 1;

    if (starsEarned === 3) {
      els.resultTitle.textContent = `بی‌نظیر بود ${AppState.activeStudent.name}!`;
      els.resultSubtitle.textContent = "همه یا تقریباً همه سؤال‌ها رو عالی جواب دادی و هر ۳ ستاره طلایی رو گرفتی!";
      SoundEngine.playWin();
      launchConfetti(42);
    } else if (starsEarned === 2) {
      els.resultTitle.textContent = `آفرین ${AppState.activeStudent.name}!`;
      els.resultSubtitle.textContent = "عملکرد خیلی خوبی داشتی! با یه کوچولو تمرین بیشتر می‌تونی ۳ ستاره بگیری.";
      SoundEngine.playWin();
      launchConfetti(26);
    } else if (starsEarned === 1) {
      els.resultTitle.textContent = "۱ ستاره گرفتی — بهتره دوباره تمرین کنی!";
      els.resultSubtitle.textContent = "مرحله بعدی باز شد، اما بهتره دوباره این مرحله رو انجام بدی تا در این جدول ضرب کاملاً قوی بشی.";
      SoundEngine.playWin();
    } else {
      els.resultTitle.textContent = session.timedOut
        ? "زمان امتحان به پایان رسید!"
        : "تلاش خوبی بود، دوباره امتحان کن!";
      els.resultSubtitle.textContent = "برای باز شدن مرحله بعدی باید حداقل به ۶۰٪ سؤال‌ها درست جواب بدی. مطمئنیم دفعه بعد موفق می‌شی!";
    }

    if (session.timeLimitSeconds > 0) {
      els.timeResultBanner.hidden = false;
      if (session.timedOut) {
        els.timeResultBanner.className = "time-result-banner time-result-banner--timeout";
        els.timeResultText.textContent = `زمان امتحان تمام شد! به ${toFa(session.logs.length)} از ${toFa(total)} سؤال پاسخ دادی.`;
      } else {
        const elapsedSeconds = session.timeLimitSeconds - session.remainingSeconds;
        els.timeResultBanner.className = "time-result-banner time-result-banner--ok";
        els.timeResultText.textContent = `آفرین! امتحان را در زمان ${formatClockFa(elapsedSeconds)} از ${formatClockFa(session.timeLimitSeconds)} به پایان رساندی.`;
      }
    } else {
      els.timeResultBanner.hidden = true;
    }

    const nextStageId = session.stageId ? session.stageId + 1 : null;
    const hasNextStage = Boolean(nextStageId && nextStageId <= STAGES.length);
    const nextUnlocked = hasNextStage && isStageUnlocked(AppState.activeStudent, nextStageId);

    if (result && result.newlyCompleted && hasNextStage) {
      els.unlockBanner.hidden = false;
      const nextStageObj = STAGES.find((s) => s.id === nextStageId);
      els.unlockBannerText.textContent = `مرحله ${toFa(nextStageId)} (${nextStageObj.title}) برای تو باز شد!`;
    } else {
      els.unlockBanner.hidden = true;
    }

    els.resScore.textContent = formatFaNumber(session.roundScore);
    els.resCorrect.textContent = toFa(session.correctCount);
    els.resWrong.textContent = toFa(session.wrongCount);
    els.resAccuracy.textContent = `${toFa(accuracy)}٪`;

    const wrongLogs = session.logs.filter((l) => !l.isCorrect);
    if (wrongLogs.length > 0) {
      els.resultMistakesBox.hidden = false;
      els.resultMistakesList.innerHTML = "";
      wrongLogs.forEach((m) => {
        const chip = document.createElement("span");
        chip.className = "mistake-chip";
        chip.dir = "ltr";
        chip.textContent = `${toFa(m.a)} × ${toFa(m.b)} = ${toFa(m.answer)}`;
        els.resultMistakesList.appendChild(chip);
      });
    } else {
      els.resultMistakesBox.hidden = true;
    }

    if (!session.isReviewMode && nextUnlocked) {
      els.resultNextStageBtn.hidden = false;
      els.resultNextStageBtn.onclick = () => startStage(nextStageId);
    } else {
      els.resultNextStageBtn.hidden = true;
    }

    els.resultReplayBtn.onclick = () => {
      if (session.isReviewMode) startReviewSession();
      else startStage(session.stageId);
    };

    showView("result");
  }

  /* ------------------------------------------------------------------------
     ۱۲. صفحه داشبورد پیشرفت دانش‌آموز
     ------------------------------------------------------------------------ */
  function renderDashboardView() {
    const student = Storage.getStudent(AppState.activeStudent.id);
    AppState.activeStudent = student;
    updateHeader();

    const completedCount = STAGES.filter((s) => student.stages[s.id]?.completed).length;
    const totalAns = student.correctAnswers + student.wrongAnswers;
    const accuracy = totalAns > 0 ? Math.round((student.correctAnswers / totalAns) * 100) : 0;

    els.dashboardSubtitle.textContent = `گزارش کامل یادگیری و پیشرفت ${student.name} در جدول ضرب`;
    els.dashCompletedStages.textContent = `${toFa(completedCount)} از ${toFa(STAGES.length)}`;
    els.dashStagesHint.textContent =
      completedCount === STAGES.length
        ? "همه مراحل تکمیل شده!"
        : `${toFa(STAGES.length - completedCount)} مرحله تا پایان سفر`;

    els.dashTotalStars.textContent = `${toFa(student.totalStars)} از ${toFa(MAX_STARS)}`;
    els.dashStarsHint.textContent =
      student.totalStars > 0 ? "ستاره‌های درخشان تو" : "اولین ستاره‌ات رو بگیر!";

    els.dashTotalScore.textContent = formatFaNumber(student.totalScore);
    els.dashRankHint.textContent = `رتبه: ${getStudentRank(student.totalStars)}`;

    els.dashAccuracy.textContent = `${toFa(accuracy)}٪`;
    els.dashAnswersSplit.textContent = `${toFa(student.correctAnswers)} درست • ${toFa(student.wrongAnswers)} اشتباه`;

    // رندر پیشرفت تک‌تک جدول‌های ۱ تا ۱۰
    els.tableMasteryList.innerHTML = "";
    const strongTables = [];
    const weakTables = [];

    for (let num = 1; num <= 10; num++) {
      const stat = student.tableStats[num] || { correct: 0, wrong: 0 };
      const sum = stat.correct + stat.wrong;
      const pct = sum > 0 ? Math.round((stat.correct / sum) * 100) : 0;

      let statusText = "شروع نشده";
      let statusClass = "mastery-status--idle";
      if (sum > 0) {
        if (pct >= 85 && stat.correct >= 4) {
          statusText = "بسیار قوی";
          statusClass = "mastery-status--strong";
          strongTables.push({ num, pct });
        } else if (pct >= 65) {
          statusText = "رو به پیشرفت";
          statusClass = "mastery-status--mid";
        } else {
          statusText = "نیاز به تمرین";
          statusClass = "mastery-status--weak";
          weakTables.push({ num, pct });
        }
      }

      const unlocked = isStageUnlocked(student, num);
      const row = document.createElement("div");
      row.className = "mastery-row";
      row.innerHTML = `
        <span class="mastery-num">${toFa(num)}</span>
        <div class="mastery-middle">
          <div class="mastery-head">
            <span>جدول ضرب ${toFa(num)}</span>
            <span class="mastery-status ${statusClass}">${statusText}${sum > 0 ? ` (${toFa(pct)}٪)` : ""}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
        <button type="button" class="btn btn-soft btn-sm mastery-play-btn" ${unlocked ? "" : "disabled"}>
          ${unlocked ? "تمرین" : "قفل"}
        </button>
      `;

      const btn = row.querySelector(".mastery-play-btn");
      if (unlocked) {
        btn.addEventListener("click", () => startStage(num));
      }
      els.tableMasteryList.appendChild(row);
    }

    // قوی‌ترین جدول‌ها
    els.strongTablesList.innerHTML = "";
    if (strongTables.length > 0) {
      strongTables
        .sort((a, b) => b.pct - a.pct)
        .forEach((t) => {
          const pill = document.createElement("span");
          pill.className = "strong-pill";
          pill.textContent = `جدول ${toFa(t.num)} (${toFa(t.pct)}٪)`;
          els.strongTablesList.appendChild(pill);
        });
    } else {
      els.strongTablesList.innerHTML =
        `<p class="empty-hint">هنوز جدولی به تسلط بالا نرسیده؛ چند مرحله بازی کن تا جدول‌های قوی تو اینجا بدرخشند!</p>`;
    }

    // تمرین‌های نیازمند مرور
    const mistakes = Object.values(student.factMistakes || {})
      .sort((a, b) => (b.wrongCount || 0) - (a.wrongCount || 0));

    els.needsPracticeList.innerHTML = "";
    if (mistakes.length > 0) {
      mistakes.slice(0, 6).forEach((m) => {
        const item = document.createElement("div");
        item.className = "practice-item";
        item.innerHTML = `
          <span class="practice-eq" dir="ltr">${toFa(m.a)} × ${toFa(m.b)} = ${toFa(m.a * m.b)}</span>
          <span class="text-xs text-muted">${toFa(m.wrongCount)} بار اشتباه</span>
        `;
        els.needsPracticeList.appendChild(item);
      });
      els.dashStartReviewBtn.hidden = false;
    } else if (weakTables.length > 0) {
      weakTables.slice(0, 4).forEach((wt) => {
        const item = document.createElement("div");
        item.className = "practice-item";
        item.innerHTML = `
          <span class="font-bold">جدول ضرب ${toFa(wt.num)}</span>
          <span class="text-xs text-danger">دقت فعلی: ${toFa(wt.pct)}٪</span>
        `;
        els.needsPracticeList.appendChild(item);
      });
      els.dashStartReviewBtn.hidden = true;
    } else {
      els.needsPracticeList.innerHTML =
        `<p class="empty-hint">عالیه! فعلاً هیچ تمرین اشتباهی نداری که نیاز به مرور فوری داشته باشه.</p>`;
      els.dashStartReviewBtn.hidden = true;
    }

    showView("dashboard");
  }

  /* ------------------------------------------------------------------------
     ۱۳. صفحه جدول ضرب آموزشی (مرور تعاملی)
     ------------------------------------------------------------------------ */
  function renderReferenceView() {
    els.refNumberTabs.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ref-tab" + (i === AppState.refTableNum ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(i === AppState.refTableNum));
      btn.textContent = toFa(i);
      btn.addEventListener("click", () => {
        AppState.refTableNum = i;
        renderReferenceView();
      });
      els.refNumberTabs.appendChild(btn);
    }

    const base = AppState.refTableNum;
    els.refTableHeading.textContent = `جدول ضرب ${toFa(base)}`;

    els.refFactsGrid.innerHTML = "";
    for (let m = 1; m <= 10; m++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ref-fact-btn" + (m === AppState.refMultiplier ? " is-active" : "");
      btn.dir = "ltr";
      btn.textContent = `${toFa(base)} × ${toFa(m)} = ${toFa(base * m)}`;
      btn.addEventListener("click", () => {
        AppState.refMultiplier = m;
        renderReferenceVisual();
        Array.from(els.refFactsGrid.children).forEach((el, idx) => {
          el.classList.toggle("is-active", idx + 1 === m);
        });
      });
      els.refFactsGrid.appendChild(btn);
    }

    const unlocked = AppState.activeStudent && isStageUnlocked(AppState.activeStudent, base);
    els.refPracticeBtn.disabled = !unlocked;
    els.refPracticeBtn.querySelector("span").textContent = unlocked
      ? `تمرین جدول ضرب ${toFa(base)}`
      : `مرحله ${toFa(base)} هنوز قفل است`;
    els.refPracticeBtn.onclick = () => {
      if (unlocked) startStage(base);
    };

    renderReferenceVisual();
    showView("reference");
  }

  function renderReferenceVisual() {
    const a = AppState.refTableNum;
    const b = AppState.refMultiplier;
    els.refVisualEquation.textContent = `${toFa(a)} × ${toFa(b)} = ${toFa(a * b)}`;
    els.refVisualDesc.textContent = `${toFa(a)} دسته که در هر دسته ${toFa(b)} نقطه قرار دارد (مجموعاً ${toFa(a * b)} نقطه)`;
    renderDotMatrix(els.refVisualDots, a, b);
  }

  /* ------------------------------------------------------------------------
     ۱۴. کارنامه آموزشی قابل تصویربرداری، دانلود و ارسال به معلم
     ------------------------------------------------------------------------ */
  function formatShamsiNow() {
    try {
      const formatter = new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      return formatter.format(new Date());
    } catch (_err) {
      return toFa(new Date().toLocaleDateString("fa-IR"));
    }
  }

  function getDescriptiveGrade(accuracy) {
    if (accuracy >= 90) {
      return { label: "خیلی خوب (عالی)", cls: "grade-stamp--excellent", color: "#15803d", bg: "#dcfce7", border: "#86efac" };
    }
    if (accuracy >= 75) {
      return { label: "خیلی خوب", cls: "grade-stamp--good", color: "#4338ca", bg: "#eef2ff", border: "#c7d2fe" };
    }
    if (accuracy >= 60) {
      return { label: "خوب", cls: "grade-stamp--fair", color: "#b45309", bg: "#fef3c7", border: "#fde68a" };
    }
    return { label: "نیاز به تلاش بیشتر", cls: "grade-stamp--retry", color: "#be123c", bg: "#ffe4e6", border: "#fda4af" };
  }

  function buildReportData(student, stageSummary) {
    const completedCount = STAGES.filter((s) => student.stages[s.id]?.completed).length;
    const totalAns = student.correctAnswers + student.wrongAnswers;
    const overallAccuracy = totalAns > 0 ? Math.round((student.correctAnswers / totalAns) * 100) : 0;

    const strongTables = [];
    const weakTables = [];
    for (let num = 1; num <= 10; num++) {
      const stat = student.tableStats[num] || { correct: 0, wrong: 0 };
      const sum = stat.correct + stat.wrong;
      if (sum === 0) continue;
      const pct = Math.round((stat.correct / sum) * 100);
      if (pct >= 85 && stat.correct >= 4) {
        strongTables.push(toFa(num));
      } else if (pct < 65) {
        weakTables.push(toFa(num));
      }
    }

    const gradeAccuracy = stageSummary ? stageSummary.accuracy : overallAccuracy;
    const grade = getDescriptiveGrade(gradeAccuracy);

    return {
      studentName: student.name,
      avatarId: student.avatarId,
      rank: getStudentRank(student.totalStars),
      dateText: formatShamsiNow(),
      grade,
      stageSummary: stageSummary || null,
      completedCount,
      totalStages: STAGES.length,
      totalStars: student.totalStars,
      maxStars: MAX_STARS,
      totalScore: student.totalScore,
      correctAnswers: student.correctAnswers,
      wrongAnswers: student.wrongAnswers,
      overallAccuracy,
      strongTablesText: strongTables.length > 0 ? `جدول‌های ${strongTables.join("، ")}` : "در حال تکمیل تمرین‌ها",
      weakTablesText: weakTables.length > 0 ? `جدول‌های ${weakTables.join("، ")}` : "فعلاً موردی ثبت نشده"
    };
  }

  function openReportCardModal(stageSummary) {
    const student = Storage.getStudent(AppState.activeStudent.id);
    if (!student) return;
    AppState.activeStudent = student;

    const data = buildReportData(student, stageSummary);
    AppState.activeReportData = data;

    const avatar = getAvatarById(data.avatarId);
    els.reportCardDate.textContent = `تاریخ ثبت: ${data.dateText}`;
    els.reportGradeStamp.textContent = data.grade.label;
    els.reportGradeStamp.className = `grade-stamp ${data.grade.cls}`;
    els.reportAvatar.innerHTML = avatar.svg;
    els.reportStudentName.textContent = data.studentName;
    els.reportStudentRank.textContent = data.rank;

    if (data.stageSummary) {
      els.reportStageSection.hidden = false;
      els.reportStageHeading.textContent = data.stageSummary.isFinalStage
        ? "نتیجه آزمون نهایی قهرمانی"
        : data.stageSummary.isChampionship
          ? "نتیجه امتحان قهرمانی"
          : "نتیجه این مرحله";
      els.reportStageName.textContent = data.stageSummary.stageTitle;
      const filled = "★".repeat(data.stageSummary.starsEarned);
      const empty = "☆".repeat(3 - data.stageSummary.starsEarned);
      els.reportStageStars.textContent = filled + empty;
      els.reportStageScore.textContent = formatFaNumber(data.stageSummary.roundScore);
      els.reportStageAccuracy.textContent = `${toFa(data.stageSummary.accuracy)}٪`;
    } else {
      els.reportStageSection.hidden = true;
    }

    els.reportTotalStages.textContent = `${toFa(data.completedCount)} از ${toFa(data.totalStages)}`;
    els.reportTotalStars.textContent = `${toFa(data.totalStars)} از ${toFa(data.maxStars)}`;
    els.reportTotalScore.textContent = formatFaNumber(data.totalScore);
    els.reportTotalAccuracy.textContent = `${toFa(data.overallAccuracy)}٪`;
    els.reportStrongTables.textContent = data.strongTablesText;
    els.reportWeakTables.textContent = data.weakTablesText;

    const supportsShare = typeof navigator !== "undefined" && typeof navigator.canShare === "function";
    els.shareReportBtn.hidden = !supportsShare;
    els.reportCardModal.hidden = false;
  }

  function closeReportCardModal() {
    els.reportCardModal.hidden = true;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function renderReportCardCanvas(data) {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_err) {
        // ادامه با فونت پیش‌فرض
      }
    }

    const width = 1080;
    const height = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    ctx.direction = "rtl";
    const fontFamily = '"Vazirmatn", "Tahoma", "Segoe UI", sans-serif';

    // پس‌زمینه ملایم
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#fffdf7");
    bgGrad.addColorStop(0.55, "#eef2ff");
    bgGrad.addColorStop(1, "#fef3c7");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // کارت اصلی کارنامه
    const pad = 54;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;

    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 14;
    drawRoundedRect(ctx, pad, pad, cardW, cardH, 42);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    drawRoundedRect(ctx, pad, pad, cardW, cardH, 42);
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#4338ca";
    ctx.stroke();

    drawRoundedRect(ctx, pad + 18, pad + 18, cardW - 36, cardH - 36, 30);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fde68a";
    ctx.stroke();

    const innerX = pad + 56;
    const innerW = cardW - 112;
    let curY = pad + 56;

    // بنر بالای کارنامه
    const headerH = 200;
    const hGrad = ctx.createLinearGradient(innerX, curY, innerX + innerW, curY + headerH);
    hGrad.addColorStop(0, "#eef2ff");
    hGrad.addColorStop(1, "#fef9c3");
    drawRoundedRect(ctx, innerX, curY, innerW, headerH, 28);
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#c7d2fe";
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = "#312e81";
    ctx.font = `900 44px ${fontFamily}`;
    ctx.fillText("کارنامه آموزشی قهرمان جدول ضرب", innerX + innerW - 36, curY + 86);

    ctx.fillStyle = "#475569";
    ctx.font = `700 26px ${fontFamily}`;
    ctx.fillText(`تاریخ ثبت: ${data.dateText}`, innerX + innerW - 36, curY + 142);

    // مهر ارزشیابی توصیفی
    ctx.save();
    const stampX = innerX + 165;
    const stampY = curY + headerH / 2;
    ctx.translate(stampX, stampY);
    ctx.rotate(-0.07);
    drawRoundedRect(ctx, -135, -42, 270, 84, 18);
    ctx.fillStyle = data.grade.bg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.strokeStyle = data.grade.color;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = "center";
    ctx.fillStyle = data.grade.color;
    ctx.font = `900 28px ${fontFamily}`;
    ctx.fillText(data.grade.label, 0, 10);
    ctx.restore();

    curY += headerH + 34;

    // نوار مشخصات دانش‌آموز
    drawRoundedRect(ctx, innerX, curY, innerW, 118, 22);
    ctx.fillStyle = "#f1f5f9";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#dbe3ef";
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = "#0f172a";
    ctx.font = `900 38px ${fontFamily}`;
    ctx.fillText(`نام دانش‌آموز: ${data.studentName}`, innerX + innerW - 34, curY + 56);

    ctx.fillStyle = "#4338ca";
    ctx.font = `700 26px ${fontFamily}`;
    ctx.fillText(`رتبه فعلی: ${data.rank}`, innerX + innerW - 34, curY + 96);

    curY += 152;

    // بخش نتیجه مرحله (در صورت باز شدن از صفحه پایان مرحله)
    if (data.stageSummary) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#334155";
      ctx.font = `800 30px ${fontFamily}`;
      const secLabel = data.stageSummary.isFinalStage
        ? "نتیجه آزمون نهایی قهرمانی"
        : data.stageSummary.isChampionship
          ? "نتیجه امتحان قهرمانی"
          : "نتیجه این مرحله";
      ctx.fillText(secLabel, innerX + innerW, curY + 28);
      curY += 48;

      drawRoundedRect(ctx, innerX, curY, innerW, 180, 24);
      ctx.fillStyle = "#fffbeb";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#fde68a";
      ctx.stroke();

      const stageCols = [
        { label: "نام مرحله", value: data.stageSummary.stageTitle, color: "#0f172a", size: 26 },
        { label: "ستاره‌های مرحله", value: "★".repeat(data.stageSummary.starsEarned) + "☆".repeat(3 - data.stageSummary.starsEarned), color: "#f59e0b", size: 38 },
        { label: "امتیاز مرحله", value: formatFaNumber(data.stageSummary.roundScore), color: "#4338ca", size: 38 },
        { label: "دقت مرحله", value: `${toFa(data.stageSummary.accuracy)}٪`, color: "#15803d", size: 38 }
      ];

      const colW = innerW / 2;
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = innerX + innerW - colW * col - colW / 2;
        const cy = curY + row * 86 + 34;
        ctx.textAlign = "center";
        ctx.fillStyle = "#475569";
        ctx.font = `700 21px ${fontFamily}`;
        ctx.fillText(stageCols[i].label, cx, cy);
        ctx.fillStyle = stageCols[i].color;
        ctx.font = `900 ${stageCols[i].size}px ${fontFamily}`;
        ctx.fillText(stageCols[i].value, cx, cy + 38);
      }

      curY += 216;
    }

    // بخش عملکرد کلی
    ctx.textAlign = "right";
    ctx.fillStyle = "#334155";
    ctx.font = `800 30px ${fontFamily}`;
    ctx.fillText("عملکرد کلی در جدول ضرب", innerX + innerW, curY + 28);
    curY += 48;

    const kpis = [
      { label: "مراحل تکمیل‌شده", value: `${toFa(data.completedCount)} از ${toFa(data.totalStages)}`, accent: "#4338ca" },
      { label: "مجموع ستاره‌ها", value: `${toFa(data.totalStars)} از ${toFa(data.maxStars)}`, accent: "#f59e0b" },
      { label: "مجموع امتیازها", value: formatFaNumber(data.totalScore), accent: "#0f766e" },
      { label: "دقت کل پاسخ‌ها", value: `${toFa(data.overallAccuracy)}٪`, accent: "#15803d" }
    ];

    const gap = 24;
    const boxW = (innerW - gap) / 2;
    const boxH = 128;

    kpis.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = innerX + innerW - boxW - col * (boxW + gap);
      const by = curY + row * (boxH + 20);

      drawRoundedRect(ctx, bx, by, boxW, boxH, 22);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#dbe3ef";
      ctx.stroke();

      drawRoundedRect(ctx, bx, by, boxW, 10, 5);
      ctx.fillStyle = item.accent;
      ctx.fill();

      ctx.textAlign = "center";
      ctx.fillStyle = "#475569";
      ctx.font = `700 24px ${fontFamily}`;
      ctx.fillText(item.label, bx + boxW / 2, by + 54);

      ctx.fillStyle = "#0f172a";
      ctx.font = `900 40px ${fontFamily}`;
      ctx.fillText(item.value, bx + boxW / 2, by + 102);
    });

    curY += boxH * 2 + 54;

    // کادرهای جدول‌های قوی و نیازمند تمرین
    const noteW = (innerW - gap) / 2;
    const noteH = 112;

    const strongX = innerX + innerW - noteW;
    drawRoundedRect(ctx, strongX, curY, noteW, noteH, 20);
    ctx.fillStyle = "#dcfce7";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#86efac";
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillStyle = "#14532d";
    ctx.font = `800 24px ${fontFamily}`;
    ctx.fillText("جدول‌های قوی:", strongX + noteW - 24, curY + 44);
    ctx.font = `700 22px ${fontFamily}`;
    ctx.fillText(data.strongTablesText, strongX + noteW - 24, curY + 84);

    drawRoundedRect(ctx, innerX, curY, noteW, noteH, 20);
    ctx.fillStyle = "#fef3c7";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fde68a";
    ctx.stroke();
    ctx.fillStyle = "#92400e";
    ctx.font = `800 24px ${fontFamily}`;
    ctx.fillText("نیازمند تمرین بیشتر:", innerX + noteW - 24, curY + 44);
    ctx.font = `700 22px ${fontFamily}`;
    ctx.fillText(data.weakTablesText, innerX + noteW - 24, curY + 84);

    // پاورقی تاییدیه کارنامه
    const footerY = pad + cardH - 58;
    ctx.beginPath();
    ctx.setLineDash([8, 8]);
    ctx.moveTo(innerX, footerY - 34);
    ctx.lineTo(innerX + innerW, footerY - 34);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#cbd5e1";
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = `700 24px ${fontFamily}`;
    ctx.fillText("تأیید عملکرد آموزشی در بازی قهرمان جدول ضرب", width / 2, footerY + 4);

    return canvas;
  }

  function triggerDownloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function canvasToPngBlob(canvas) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  }

  async function downloadReportCardImage() {
    if (!AppState.activeReportData) return;
    try {
      const canvas = await renderReportCardCanvas(AppState.activeReportData);
      const blob = await canvasToPngBlob(canvas);
      if (blob) {
        triggerDownloadBlob(blob, "karnameh-jadval-zarb.png");
      } else {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = "karnameh-jadval-zarb.png";
        link.click();
      }
      showToast("عکس کارنامه با موفقیت ذخیره شد! حالا می‌تونی برای معلمت بفرستی.");
    } catch (_err) {
      showToast("ذخیره خودکار عکس انجام نشد؛ لطفاً از همین کارنامه اسکرین‌شات بگیر.");
    }
  }

  async function shareReportCardImage() {
    if (!AppState.activeReportData) return;
    try {
      const canvas = await renderReportCardCanvas(AppState.activeReportData);
      const blob = await canvasToPngBlob(canvas);
      if (!blob) {
        await downloadReportCardImage();
        return;
      }
      const file = new File([blob], "karnameh-jadval-zarb.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "کارنامه قهرمان جدول ضرب",
          text: `کارنامه جدول ضرب ${AppState.activeReportData.studentName}`
        });
      } else {
        triggerDownloadBlob(blob, "karnameh-jadval-zarb.png");
        showToast("عکس کارنامه ذخیره شد؛ می‌تونی در پیام‌رسان برای معلمت ارسال کنی.");
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
      await downloadReportCardImage();
    }
  }

  /* ------------------------------------------------------------------------
     ۱۵. رویدادها و راه‌اندازی اولیه
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bindEvents() {
    // ثبت پروفایل جدید
    els.createProfileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = els.studentNameInput.value.trim();
      if (name.length < 2) {
        els.nameError.textContent = "لطفاً نام خودت رو بنویس (حداقل ۲ حرف).";
        els.nameError.hidden = false;
        els.studentNameInput.focus();
        return;
      }
      els.nameError.hidden = true;
      const created = Storage.createStudent(name, AppState.selectedAvatarId);
      els.studentNameInput.value = "";
      AppState.activeStudent = created;
      updateHeader();
      renderStagesView();
      showToast(`پروفایل ${created.name} ساخته شد! بریم برای بازی!`);
    });

    els.studentNameInput.addEventListener("input", () => {
      if (!els.nameError.hidden) els.nameError.hidden = true;
    });

    // ناوبری بالا
    els.navBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        if (target === "stages") renderStagesView();
        else if (target === "dashboard") renderDashboardView();
        else if (target === "reference") renderReferenceView();
      });
    });

    // تغییر صدا
    els.soundToggleBtn.addEventListener("click", () => {
      if (!AppState.activeStudent) return;
      const nextState = !SoundEngine.enabled;
      AppState.activeStudent = Storage.updateSoundPreference(AppState.activeStudent.id, nextState);
      updateHeader();
      showToast(nextState ? "صدای بازی روشن شد" : "صدای بازی خاموش شد");
    });

    // تغییر دانش‌آموز
    els.switchStudentBtn.addEventListener("click", () => {
      clearTimeout(AppState.autoAdvanceTimer);
      Storage.clearActiveStudent();
      AppState.activeStudent = null;
      renderLoginView();
    });

    // دکمه‌های مرور اشتباه‌ها و بازگشت‌ها
    els.quickReviewBtn.addEventListener("click", startReviewSession);
    els.dashStartReviewBtn.addEventListener("click", startReviewSession);
    els.exitPlayBtn.addEventListener("click", renderStagesView);
    els.resultStagesBtn.addEventListener("click", renderStagesView);
    els.dashboardBackBtn.addEventListener("click", renderStagesView);

    // راهنمای تصویری وسط بازی
    els.visualHintBtn.addEventListener("click", () => {
      const session = AppState.session;
      if (!session) return;
      const q = session.questions[session.index];
      const willShow = els.visualHintPanel.hidden;
      els.visualHintPanel.hidden = !willShow;
      if (willShow) {
        els.visualHintBreakdown.innerHTML = `
          <div class="hint-part hint-part--groups">
            <span class="hint-part-num">${toFa(q.a)}</span>
            <span class="hint-part-label">تعداد دسته</span>
          </div>
          <span class="hint-op" aria-hidden="true">×</span>
          <div class="hint-part hint-part--members">
            <span class="hint-part-num">${toFa(q.b)}</span>
            <span class="hint-part-label">اعضای دسته</span>
          </div>
          <span class="hint-op" aria-hidden="true">=</span>
          <div class="hint-part hint-part--unknown">
            <span class="hint-part-num">؟</span>
            <span class="hint-part-label">خودت بشمار</span>
          </div>
        `;
        els.visualHintCaption.textContent = `${toFa(q.a)} دسته داریم و در هر دسته ${toFa(q.b)} عضو (نقطه) هست؛ نقطه‌ها رو بشمار!`;
        renderDotMatrix(els.visualHintDots, q.a, q.b, true);
      }
    });

    // دکمه سؤال بعدی
    els.nextQuestionBtn.addEventListener("click", advanceQuestion);

    // مودال حذف
    els.modalCancelBtn.addEventListener("click", closeDeleteModal);
    els.confirmModal.addEventListener("click", (e) => {
      if (e.target === els.confirmModal) closeDeleteModal();
    });
    els.modalConfirmBtn.addEventListener("click", () => {
      if (AppState.pendingDeleteId) {
        Storage.deleteStudent(AppState.pendingDeleteId);
        closeDeleteModal();
        renderLoginView();
        showToast("پروفایل با موفقیت حذف شد.");
      }
    });

    // دکمه‌های کارنامه برای ارسال به معلم
    els.resultReportCardBtn.addEventListener("click", () => {
      openReportCardModal(AppState.lastSessionSummary);
    });
    els.dashReportCardBtn.addEventListener("click", () => {
      openReportCardModal(null);
    });
    els.closeReportBtn.addEventListener("click", closeReportCardModal);
    els.reportCardModal.addEventListener("click", (e) => {
      if (e.target === els.reportCardModal) closeReportCardModal();
    });
    els.downloadReportBtn.addEventListener("click", downloadReportCardImage);
    els.shareReportBtn.addEventListener("click", shareReportCardImage);

    // کلیدهای میانبر صفحه‌کلید برای لپ‌تاپ و رایانه
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.reportCardModal.hidden) {
        closeReportCardModal();
        return;
      }
      if (AppState.currentView !== "play" || !AppState.session) return;
      if (e.key >= "1" && e.key <= "4" && !AppState.session.answered) {
        const idx = Number(e.key) - 1;
        const btn = els.answersGrid.querySelector(`.answer-btn[data-index="${idx}"]`);
        if (btn && !btn.disabled) btn.click();
      } else if (e.key === "Enter" && AppState.session.answered && !els.nextQuestionBtn.hidden) {
        advanceQuestion();
      }
    });
  }

  function init() {
    bindEvents();
    const active = Storage.getActiveStudent();
    if (active) {
      AppState.activeStudent = active;
      updateHeader();
      renderStagesView();
    } else {
      renderLoginView();
    }
  }

  init();
})();

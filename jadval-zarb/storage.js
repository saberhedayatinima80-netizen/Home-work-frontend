/* ==========================================================================
   سیستم ذخیره‌سازی پروفایل دانش‌آموزان (آماده برای توسعه به دیتابیس آنلاین و پنل معلم)
   ========================================================================== */
(function (global) {
  "use strict";

  const STORAGE_KEY = "jadval_zarb_ir_v1";

  function createEmptyTableStats() {
    const stats = {};
    for (let i = 1; i <= 10; i++) {
      stats[i] = { correct: 0, wrong: 0 };
    }
    return stats;
  }

  function generateStudentId() {
    const randomPart = Math.random().toString(36).slice(2, 8);
    return "stu_" + Date.now().toString(36) + "_" + randomPart;
  }

  /**
   * لایه آداپتور ذخیره‌سازی محلی
   * در نسخه آنلاین آینده می‌توان یک آداپتور مبتنی بر سرور را با همین رابط جایگزین کرد.
   */
  class LocalStorageAdapter {
    constructor(key) {
      this.key = key;
      this.memoryFallback = null;
    }

    read() {
      try {
        const raw = global.localStorage.getItem(this.key);
        if (!raw) return { version: 1, activeStudentId: null, students: {} };
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || !parsed.students) {
          return { version: 1, activeStudentId: null, students: {} };
        }
        return parsed;
      } catch (_err) {
        return this.memoryFallback || { version: 1, activeStudentId: null, students: {} };
      }
    }

    write(payload) {
      this.memoryFallback = payload;
      try {
        global.localStorage.setItem(this.key, JSON.stringify(payload));
      } catch (_err) {
        // در حالت محدودیت حافظه مرورگر، داده در حافظه موقت حفظ می‌شود
      }
    }
  }

  class StudentRepository {
    constructor(adapter) {
      this.adapter = adapter;
    }

    _loadState() {
      const state = this.adapter.read();
      if (!state.students || typeof state.students !== "object") {
        state.students = {};
      }
      return state;
    }

    _saveState(state) {
      this.adapter.write(state);
    }

    listStudents() {
      const state = this._loadState();
      return Object.values(state.students).sort((a, b) => (b.lastActiveAt || 0) - (a.lastActiveAt || 0));
    }

    getActiveStudentId() {
      return this._loadState().activeStudentId || null;
    }

    getStudent(studentId) {
      if (!studentId) return null;
      const state = this._loadState();
      const student = state.students[studentId];
      if (!student) return null;
      return this._normalizeStudent(student);
    }

    getActiveStudent() {
      const state = this._loadState();
      if (!state.activeStudentId) return null;
      return this.getStudent(state.activeStudentId);
    }

    _normalizeStudent(student) {
      const normalized = Object.assign(
        {
          id: generateStudentId(),
          name: "دانش‌آموز",
          avatarId: "lion",
          createdAt: Date.now(),
          lastActiveAt: Date.now(),
          totalScore: 0,
          totalStars: 0,
          correctAnswers: 0,
          wrongAnswers: 0,
          stages: {},
          tableStats: createEmptyTableStats(),
          factMistakes: {},
          soundEnabled: true
        },
        student
      );

      if (!normalized.tableStats) {
        normalized.tableStats = createEmptyTableStats();
      } else {
        for (let i = 1; i <= 10; i++) {
          if (!normalized.tableStats[i]) {
            normalized.tableStats[i] = { correct: 0, wrong: 0 };
          }
        }
      }

      if (!normalized.stages) normalized.stages = {};
      if (!normalized.factMistakes) normalized.factMistakes = {};
      return normalized;
    }

    createStudent(name, avatarId) {
      const cleanName = String(name || "").trim();
      const state = this._loadState();
      const now = Date.now();
      const id = generateStudentId();

      const student = this._normalizeStudent({
        id,
        name: cleanName,
        avatarId: avatarId || "lion",
        createdAt: now,
        lastActiveAt: now
      });

      state.students[id] = student;
      state.activeStudentId = id;
      this._saveState(state);
      return student;
    }

    setActiveStudent(studentId) {
      const state = this._loadState();
      if (!studentId || !state.students[studentId]) {
        state.activeStudentId = null;
        this._saveState(state);
        return null;
      }
      state.activeStudentId = studentId;
      state.students[studentId].lastActiveAt = Date.now();
      this._saveState(state);
      return this._normalizeStudent(state.students[studentId]);
    }

    clearActiveStudent() {
      const state = this._loadState();
      state.activeStudentId = null;
      this._saveState(state);
    }

    deleteStudent(studentId) {
      const state = this._loadState();
      delete state.students[studentId];
      if (state.activeStudentId === studentId) {
        state.activeStudentId = null;
      }
      this._saveState(state);
    }

    updateSoundPreference(studentId, enabled) {
      const state = this._loadState();
      if (!state.students[studentId]) return null;
      state.students[studentId].soundEnabled = Boolean(enabled);
      this._saveState(state);
      return this._normalizeStudent(state.students[studentId]);
    }

    /**
     * ثبت نتیجه هر پاسخ و مرحله برای دانش‌آموز
     */
    recordStageResult(studentId, payload) {
      const state = this._loadState();
      const raw = state.students[studentId];
      if (!raw) return null;

      const student = this._normalizeStudent(raw);
      const {
        stageId,
        isReviewMode,
        roundScore,
        correctCount,
        wrongCount,
        starsEarned,
        accuracy,
        questionLogs
      } = payload;

      student.totalScore += roundScore;
      student.correctAnswers += correctCount;
      student.wrongAnswers += wrongCount;
      student.lastActiveAt = Date.now();

      // به‌روزرسانی آمار هر جدول ضرب و فهرست اشتباه‌ها
      for (const item of questionLogs) {
        const a = item.a;
        const b = item.b;
        const key = Math.min(a, b) + "x" + Math.max(a, b);

        if (student.tableStats[a]) {
          if (item.isCorrect) student.tableStats[a].correct += 1;
          else student.tableStats[a].wrong += 1;
        }
        if (b !== a && student.tableStats[b]) {
          if (item.isCorrect) student.tableStats[b].correct += 1;
          else student.tableStats[b].wrong += 1;
        }

        if (!item.isCorrect) {
          const prev = student.factMistakes[key] || {
            a: Math.min(a, b),
            b: Math.max(a, b),
            wrongCount: 0,
            correctStreak: 0
          };
          prev.wrongCount += 1;
          prev.correctStreak = 0;
          student.factMistakes[key] = prev;
        } else if (student.factMistakes[key]) {
          student.factMistakes[key].correctStreak = (student.factMistakes[key].correctStreak || 0) + 1;
          // پس از ۲ پاسخ درست متوالی، از فهرست تمرین‌های نیازمند مرور خارج می‌شود
          if (student.factMistakes[key].correctStreak >= 2 || isReviewMode) {
            delete student.factMistakes[key];
          }
        }
      }

      // ثبت وضعیت مرحله در صورت عادی بودن مرحله
      let newlyCompleted = false;
      if (!isReviewMode && stageId) {
        const prevStage = student.stages[stageId] || {
          completed: false,
          bestStars: 0,
          bestScore: 0,
          bestAccuracy: 0,
          attempts: 0
        };

        const passed = starsEarned >= 1;
        if (passed && !prevStage.completed) {
          newlyCompleted = true;
        }

        student.stages[stageId] = {
          completed: prevStage.completed || passed,
          bestStars: Math.max(prevStage.bestStars, starsEarned),
          bestScore: Math.max(prevStage.bestScore, roundScore),
          bestAccuracy: Math.max(prevStage.bestAccuracy, accuracy),
          attempts: prevStage.attempts + 1
        };

        // محاسبه دقیق مجموع ستاره‌های دانش‌آموز از بهترین ستاره هر مرحله
        let totalStars = 0;
        for (const st of Object.values(student.stages)) {
          totalStars += st.bestStars || 0;
        }
        student.totalStars = totalStars;
      }

      state.students[studentId] = student;
      this._saveState(state);

      return { student, newlyCompleted };
    }

    /**
     * خروجی استاندارد برای اتصال آینده به پنل معلم و گزارش کلاسی
     */
    getClassAnalyticsSnapshot() {
      return this.listStudents().map((s) => {
        const total = s.correctAnswers + s.wrongAnswers;
        const completedCount = Object.values(s.stages).filter((st) => st.completed).length;
        return {
          id: s.id,
          name: s.name,
          avatarId: s.avatarId,
          totalScore: s.totalScore,
          totalStars: s.totalStars,
          completedStages: completedCount,
          accuracy: total > 0 ? Math.round((s.correctAnswers / total) * 100) : 0,
          lastActiveAt: s.lastActiveAt
        };
      });
    }
  }

  global.JadvalStorage = new StudentRepository(new LocalStorageAdapter(STORAGE_KEY));
})(window);

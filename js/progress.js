/**
 * EnglishApp - Progress Tracking
 * XP, streaks, badges, word mastery — stored in localStorage
 */
const Progress = {
  data: null,

  STORAGE_KEY: 'ela_progress',

  defaults() {
    return {
      playerName: '',
      mascot: 'robot',
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastActiveDate: null,
      wordsLearned: [],      // array of word IDs marked as "known"
      wordAttempts: {},       // { wordId: { correct: N, wrong: N, lastSeen: date } }
      quizzesCompleted: 0,
      perfectQuizzes: 0,
      quizHistory: [],        // [{ topicId, score, total, date }]
      speechAttempts: 0,
      badgesUnlocked: [],     // array of badge IDs
      topicsMastered: [],     // array of topic IDs
      createdAt: new Date().toISOString(),
    };
  },

  /**
   * Initialize / load progress
   */
  init() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.data = { ...this.defaults(), ...JSON.parse(saved) };
      } catch (e) {
        this.data = this.defaults();
      }
    } else {
      this.data = this.defaults();
    }
    this.updateStreak();
    return this.data;
  },

  /**
   * Save to localStorage
   */
  save() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
  },

  /**
   * Check & update daily streak
   */
  updateStreak() {
    const today = new Date().toDateString();
    const lastActive = this.data.lastActiveDate;

    if (!lastActive) {
      this.data.streak = 0;
    } else if (lastActive === today) {
      // Same day, do nothing
    } else {
      const lastDate = new Date(lastActive);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        this.data.streak += 1;
      } else if (diffDays > 1) {
        this.data.streak = 0;
      }
    }

    this.data.lastActiveDate = today;
    if (this.data.streak > this.data.bestStreak) {
      this.data.bestStreak = this.data.streak;
    }
    this.save();
  },

  /**
   * Record today's activity (maintain streak)
   */
  recordActivity() {
    const today = new Date().toDateString();
    if (this.data.lastActiveDate !== today) {
      const lastDate = this.data.lastActiveDate ? new Date(this.data.lastActiveDate) : null;
      const todayDate = new Date(today);
      if (lastDate) {
        const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          this.data.streak += 1;
        } else if (diffDays > 1) {
          this.data.streak = 1;
        }
      } else {
        this.data.streak = 1;
      }
      this.data.lastActiveDate = today;
      if (this.data.streak > this.data.bestStreak) {
        this.data.bestStreak = this.data.streak;
      }
    }
    this.save();
  },

  /**
   * Add XP points
   */
  addXP(amount) {
    const oldLevel = this.getLevel();
    this.data.xp += amount;
    this.recordActivity();
    this.save();
    const newLevel = this.getLevel();
    return { levelUp: newLevel.level > oldLevel.level, newLevel };
  },

  /**
   * Get current level
   */
  getLevel() {
    const levels = AppData.levels;
    let current = levels[0];
    for (const lvl of levels) {
      if (this.data.xp >= lvl.xpRequired) {
        current = lvl;
      }
    }
    return current;
  },

  /**
   * Get XP progress to next level (0-100%)
   */
  getLevelProgress() {
    const levels = AppData.levels;
    const currentLevel = this.getLevel();
    const currentIndex = levels.findIndex(l => l.level === currentLevel.level);
    const nextLevel = levels[currentIndex + 1];

    if (!nextLevel) return 100;

    const xpInLevel = this.data.xp - currentLevel.xpRequired;
    const xpNeeded = nextLevel.xpRequired - currentLevel.xpRequired;
    return Math.min(100, Math.round((xpInLevel / xpNeeded) * 100));
  },

  /**
   * Mark a word as learned
   */
  learnWord(wordId) {
    if (!this.data.wordsLearned.includes(wordId)) {
      this.data.wordsLearned.push(wordId);
    }

    if (!this.data.wordAttempts[wordId]) {
      this.data.wordAttempts[wordId] = { correct: 0, wrong: 0, lastSeen: null };
    }
    this.data.wordAttempts[wordId].lastSeen = new Date().toISOString();
    this.save();
    this.checkBadges();
  },

  /**
   * Record a quiz word answer
   */
  recordAnswer(wordId, isCorrect) {
    if (!this.data.wordAttempts[wordId]) {
      this.data.wordAttempts[wordId] = { correct: 0, wrong: 0, lastSeen: null };
    }
    if (isCorrect) {
      this.data.wordAttempts[wordId].correct += 1;
    } else {
      this.data.wordAttempts[wordId].wrong += 1;
    }
    this.data.wordAttempts[wordId].lastSeen = new Date().toISOString();
    this.save();
  },

  /**
   * Complete a quiz
   */
  completeQuiz(topicId, score, total) {
    this.data.quizzesCompleted += 1;
    if (score === total) {
      this.data.perfectQuizzes += 1;
    }
    this.data.quizHistory.push({
      topicId,
      score,
      total,
      date: new Date().toISOString()
    });

    // Check if topic is mastered (scored 100% at least once)
    if (score === total && !this.data.topicsMastered.includes(topicId)) {
      this.data.topicsMastered.push(topicId);
    }

    this.save();
    this.checkBadges();
  },

  /**
   * Record a speech attempt
   */
  recordSpeechAttempt() {
    this.data.speechAttempts += 1;
    this.save();
    this.checkBadges();
  },

  /**
   * Get topic progress (0-100%)
   */
  getTopicProgress(topicId) {
    const topic = AppData.topics.find(t => t.id === topicId);
    if (!topic) return 0;

    const totalWords = topic.words.length;
    const learnedWords = topic.words.filter(w => this.data.wordsLearned.includes(w.id)).length;
    return Math.round((learnedWords / totalWords) * 100);
  },

  /**
   * Check and unlock badges
   */
  checkBadges() {
    const newBadges = [];

    for (const badge of AppData.badges) {
      if (this.data.badgesUnlocked.includes(badge.id)) continue;

      let unlocked = false;
      const d = this.data;

      switch (badge.id) {
        case 'first_word': unlocked = d.wordsLearned.length >= 1; break;
        case 'ten_words': unlocked = d.wordsLearned.length >= 10; break;
        case 'fifty_words': unlocked = d.wordsLearned.length >= 50; break;
        case 'hundred_words': unlocked = d.wordsLearned.length >= 100; break;
        case 'first_quiz': unlocked = d.quizzesCompleted >= 1; break;
        case 'ten_quizzes': unlocked = d.quizzesCompleted >= 10; break;
        case 'perfect_score': unlocked = d.perfectQuizzes >= 1; break;
        case 'three_streak': unlocked = d.streak >= 3; break;
        case 'seven_streak': unlocked = d.streak >= 7; break;
        case 'speaker': unlocked = d.speechAttempts >= 10; break;
        case 'topic_master': unlocked = d.topicsMastered.length >= 1; break;
        case 'all_topics': unlocked = d.topicsMastered.length >= 10; break;
      }

      if (unlocked) {
        this.data.badgesUnlocked.push(badge.id);
        newBadges.push(badge);
      }
    }

    if (newBadges.length > 0) {
      this.save();
      // Dispatch event for badge notification
      document.dispatchEvent(new CustomEvent('badgeUnlocked', { detail: { badges: newBadges } }));
    }

    return newBadges;
  },

  /**
   * Get overall accuracy
   */
  getAccuracy() {
    let totalCorrect = 0;
    let totalAttempts = 0;

    for (const wa of Object.values(this.data.wordAttempts)) {
      totalCorrect += wa.correct;
      totalAttempts += wa.correct + wa.wrong;
    }

    return totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  },

  /**
   * Reset all progress
   */
  reset() {
    this.data = this.defaults();
    this.save();
    localStorage.removeItem('ela_lang');
  },

  /**
   * Check if first-time user
   */
  isNewUser() {
    return !this.data.playerName;
  },

  /**
   * Set player info
   */
  setPlayer(name, mascot) {
    this.data.playerName = name;
    this.data.mascot = mascot;
    this.data.streak = 1;
    this.data.lastActiveDate = new Date().toDateString();
    this.save();
  }
};

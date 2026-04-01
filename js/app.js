/**
 * EnglishApp - Main Application Controller
 * Routing, state management, UI rendering
 */
const App = {
  currentScreen: 'welcome',
  audioCtx: null,

  /**
   * Initialize the app
   */
  init() {
    I18n.init();
    Progress.init();
    Speech.init();

    // Check if new user
    if (Progress.isNewUser()) {
      this.showScreen('welcome');
    } else {
      this.showScreen('home');
    }

    // Listen for language changes
    document.addEventListener('langChanged', () => this.refreshScreen());

    // Listen for badge unlocks
    document.addEventListener('badgeUnlocked', (e) => {
      this.showBadgeNotification(e.detail.badges);
    });

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    // Update all translatable elements
    this.updateTranslations();
  },

  /**
   * Show a screen by ID
   */
  showScreen(screenId) {
    this.currentScreen = screenId;
    const app = document.getElementById('app');
    if (!app) return;

    // Hide all screens
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

    // Show target screen
    const screen = document.getElementById(`screen-${screenId}`);
    if (screen) {
      screen.classList.add('active');
    }

    // Render screen content
    switch (screenId) {
      case 'welcome': this.renderWelcome(); break;
      case 'home': this.renderHome(); break;
      case 'topics': this.renderTopics(); break;
      case 'profile': this.renderProfile(); break;
    }

    // Update nav
    this.updateNav(screenId);

    // Scroll to top
    window.scrollTo(0, 0);
  },

  /**
   * Refresh current screen (after language change)
   */
  refreshScreen() {
    this.showScreen(this.currentScreen);
    this.updateTranslations();
  },

  /**
   * Update bottom navigation active state
   */
  updateNav(screenId) {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.screen === screenId);
    });
    // Show/hide nav
    const nav = document.getElementById('bottom-nav');
    if (nav) {
      const hideNav = ['welcome', 'learn', 'quiz'].includes(screenId);
      nav.classList.toggle('hidden', hideNav);
    }
  },

  /**
   * Update all elements with data-i18n attribute
   */
  updateTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = I18n.t(el.dataset.i18n);
    });
  },

  // ========================
  // SCREEN RENDERERS
  // ========================

  /**
   * Render Welcome Screen (mascot selection)
   */
  renderWelcome() {
    const screen = document.getElementById('screen-welcome');
    if (!screen) return;

    screen.innerHTML = `
      <div class="welcome-container">
        <div class="welcome-bg-shapes">
          <div class="shape shape-1"></div>
          <div class="shape shape-2"></div>
          <div class="shape shape-3"></div>
        </div>

        <div class="welcome-content">
          <h1 class="welcome-title">
            <span class="title-emoji">🌟</span>
            ${I18n.t('app_name')}
          </h1>
          <p class="welcome-tagline">${I18n.t('app_tagline')}</p>

          <div class="lang-toggle-welcome">
            <button class="lang-btn ${I18n.currentLang === 'vi' ? 'active' : ''}" onclick="I18n.setLang('vi')">🇻🇳 VI</button>
            <button class="lang-btn ${I18n.currentLang === 'en' ? 'active' : ''}" onclick="I18n.setLang('en')">🇬🇧 EN</button>
          </div>

          <h2 class="welcome-subtitle">${I18n.t('welcome_subtitle')}</h2>

          <div class="mascot-grid" id="mascot-grid">
            <div class="mascot-card" data-mascot="robot" onclick="App.selectMascot('robot', this)">
              <div class="mascot-img-wrapper">
                <img src="assets/images/mascot-robot.png" alt="Robot" class="mascot-img" />
              </div>
              <div class="mascot-name">${I18n.t('choose_robot')}</div>
              <div class="mascot-desc">${I18n.t('robot_desc')}</div>
            </div>
            <div class="mascot-card" data-mascot="owl" onclick="App.selectMascot('owl', this)">
              <div class="mascot-img-wrapper">
                <img src="assets/images/mascot-owl.png" alt="Owl" class="mascot-img" />
              </div>
              <div class="mascot-name">${I18n.t('choose_owl')}</div>
              <div class="mascot-desc">${I18n.t('owl_desc')}</div>
            </div>
            <div class="mascot-card" data-mascot="fox" onclick="App.selectMascot('fox', this)">
              <div class="mascot-img-wrapper">
                <img src="assets/images/mascot-fox.png" alt="Fox" class="mascot-img" />
              </div>
              <div class="mascot-name">${I18n.t('choose_fox')}</div>
              <div class="mascot-desc">${I18n.t('fox_desc')}</div>
            </div>
          </div>

          <div class="welcome-name-section" id="welcome-name-section" style="display:none">
            <label class="name-label">${I18n.t('enter_name')}</label>
            <input type="text" id="player-name-input" class="name-input"
              placeholder="${I18n.t('name_placeholder')}" maxlength="20" autocomplete="off" />
            <button class="btn-start" id="btn-start" onclick="App.startApp()" disabled>
              ${I18n.t('start_learning')} 🚀
            </button>
          </div>
        </div>
      </div>
    `;

    // Name input handler
    setTimeout(() => {
      const input = document.getElementById('player-name-input');
      const btn = document.getElementById('btn-start');
      if (input && btn) {
        input.addEventListener('input', () => {
          btn.disabled = input.value.trim().length < 1;
        });
        input.addEventListener('keypress', (e) => {
          if (e.key === 'Enter' && input.value.trim().length >= 1) {
            App.startApp();
          }
        });
      }
    }, 100);
  },

  selectedMascot: null,

  selectMascot(mascot, element) {
    this.selectedMascot = mascot;

    // Update selection UI
    document.querySelectorAll('.mascot-card').forEach(card => {
      card.classList.remove('selected');
    });
    element.classList.add('selected');

    // Show name input
    const nameSection = document.getElementById('welcome-name-section');
    if (nameSection) {
      nameSection.style.display = 'block';
      nameSection.classList.add('fade-in');
      setTimeout(() => {
        document.getElementById('player-name-input')?.focus();
      }, 300);
    }

    this.playSound('pop');
  },

  startApp() {
    const nameInput = document.getElementById('player-name-input');
    const name = nameInput ? nameInput.value.trim() : 'Player';

    if (!this.selectedMascot) return;
    if (name.length < 1) return;

    Progress.setPlayer(name, this.selectedMascot);
    this.playSound('celebration');
    this.createConfetti();

    setTimeout(() => {
      this.showScreen('home');
    }, 800);
  },

  /**
   * Render Home Screen
   */
  renderHome() {
    const screen = document.getElementById('screen-home');
    if (!screen) return;

    const data = Progress.data;
    const level = Progress.getLevel();
    const levelProgress = Progress.getLevelProgress();
    const greeting = this.getGreeting();
    const mascotSrc = `assets/images/mascot-${data.mascot}.png`;

    screen.innerHTML = `
      <div class="home-container">
        <div class="home-header">
          <div class="home-greeting">
            <img src="${mascotSrc}" alt="Mascot" class="home-mascot-img mascot-bounce" />
            <div class="greeting-text">
              <h2>${greeting}, <span class="player-name">${data.playerName}</span>! 👋</h2>
              <p class="home-subtitle">${I18n.t('home_subtitle')}</p>
            </div>
          </div>
          <button class="lang-toggle-btn" onclick="I18n.toggle()" title="Switch language">
            ${I18n.currentLang === 'vi' ? '🇻🇳' : '🇬🇧'}
          </button>
        </div>

        <div class="stats-bar">
          <div class="stat-item">
            <div class="stat-icon">🔥</div>
            <div class="stat-value">${data.streak}</div>
            <div class="stat-label">${I18n.t('daily_streak')}</div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">${level.emoji}</div>
            <div class="stat-value">${level.level}</div>
            <div class="stat-label">${I18n.t('level')}</div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">⭐</div>
            <div class="stat-value">${data.xp}</div>
            <div class="stat-label">${I18n.t('xp_points')}</div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">📚</div>
            <div class="stat-value">${data.wordsLearned.length}</div>
            <div class="stat-label">${I18n.t('words_learned')}</div>
          </div>
        </div>

        <div class="level-bar">
          <div class="level-info">
            <span>${I18n.name(level.name)}</span>
            <span>${levelProgress}%</span>
          </div>
          <div class="level-progress">
            <div class="level-progress-fill" style="width: ${levelProgress}%"></div>
          </div>
        </div>

        <h3 class="section-title">${I18n.t('topics')} 📖</h3>

        <div class="topic-grid">
          ${AppData.topics.map((topic, i) => {
            const progress = Progress.getTopicProgress(topic.id);
            const mastered = Progress.data.topicsMastered.includes(topic.id);
            return `
              <div class="topic-card ${mastered ? 'mastered' : ''}" style="--topic-color: ${topic.color}; --topic-gradient: ${topic.gradient}; animation-delay: ${i * 0.05}s" onclick="App.openTopic('${topic.id}')">
                <div class="topic-card-bg" style="background: ${topic.gradient}"></div>
                <div class="topic-emoji">${topic.emoji}</div>
                <div class="topic-name">${I18n.name(topic.name)}</div>
                <div class="topic-words">${topic.words.length} ${I18n.t('words_learned').toLowerCase()}</div>
                <div class="topic-progress-bar">
                  <div class="topic-progress-fill" style="width: ${progress}%"></div>
                </div>
                ${mastered ? '<div class="topic-badge">⭐</div>' : ''}
                ${progress > 0 && progress < 100 ? '<div class="topic-continue">' + I18n.t('continue_learning') + '</div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  /**
   * Open a topic (show Learn/Quiz choice)
   */
  openTopic(topicId) {
    this.showScreen('topics');
    this.renderTopicDetail(topicId);
  },

  /**
   * Render Topics list screen
   */
  renderTopics() {
    // Just show home with topics — topics screen doubles as topic detail
  },

  /**
   * Render topic detail (learn or quiz)
   */
  renderTopicDetail(topicId) {
    const topic = AppData.topics.find(t => t.id === topicId);
    if (!topic) return;

    const screen = document.getElementById('screen-topics');
    if (!screen) return;

    const progress = Progress.getTopicProgress(topicId);
    const wordsLearned = topic.words.filter(w => Progress.data.wordsLearned.includes(w.id)).length;

    screen.innerHTML = `
      <div class="topic-detail">
        <div class="topic-detail-header" style="background: ${topic.gradient}">
          <button class="btn-back-white" onclick="App.showScreen('home')">← ${I18n.t('nav_home')}</button>
          <div class="topic-detail-emoji">${topic.emoji}</div>
          <h2 class="topic-detail-title">${I18n.name(topic.name)}</h2>
          <div class="topic-detail-progress">
            ${wordsLearned}/${topic.words.length} ${I18n.t('words_learned')} • ${progress}%
          </div>
          <div class="topic-detail-progress-bar">
            <div class="topic-detail-progress-fill" style="width: ${progress}%"></div>
          </div>
        </div>

        <div class="topic-actions">
          <button class="topic-action-btn learn-btn" onclick="Vocabulary.start('${topicId}'); App.showScreen('learn')">
            <div class="action-icon">📚</div>
            <div class="action-text">
              <div class="action-title">${I18n.t('learn')} — ${I18n.t('learn_title')}</div>
              <div class="action-desc">${I18n.t('tap_to_flip')}</div>
            </div>
            <div class="action-arrow">→</div>
          </button>

          <button class="topic-action-btn quiz-btn" onclick="Quiz.start('${topicId}')">
            <div class="action-icon">📝</div>
            <div class="action-text">
              <div class="action-title">${I18n.t('quiz')} — ${I18n.t('quiz_title')}</div>
              <div class="action-desc">8 ${I18n.t('quiz_question').toLowerCase()}</div>
            </div>
            <div class="action-arrow">→</div>
          </button>

          <button class="topic-action-btn speak-btn" onclick="App.startSpeakPractice('${topicId}')">
            <div class="action-icon">🎤</div>
            <div class="action-text">
              <div class="action-title">${I18n.t('speak')} — ${I18n.t('phonetic')}</div>
              <div class="action-desc">${I18n.t('speech_say')} ...</div>
            </div>
            <div class="action-arrow">→</div>
          </button>
        </div>

        <div class="word-list-section">
          <h3 class="section-title">${I18n.t('words_learned')} (${topic.words.length})</h3>
          <div class="word-list">
            ${topic.words.map(w => {
              const learned = Progress.data.wordsLearned.includes(w.id);
              return `
                <div class="word-list-item ${learned ? 'learned' : ''}" onclick="Speech.speakWord('${w.word}')">
                  <span class="word-emoji">${w.emoji}</span>
                  <span class="word-text">${w.word}</span>
                  <span class="word-meaning">${w.meaning}</span>
                  <span class="word-status">${learned ? '✅' : '○'}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Start speak practice for a topic
   */
  startSpeakPractice(topicId) {
    Vocabulary.start(topicId);
    App.showScreen('learn');
  },

  /**
   * Render Profile Screen
   */
  renderProfile() {
    const screen = document.getElementById('screen-profile');
    if (!screen) return;

    const data = Progress.data;
    const level = Progress.getLevel();
    const accuracy = Progress.getAccuracy();
    const mascotSrc = `assets/images/mascot-${data.mascot}.png`;

    screen.innerHTML = `
      <div class="profile-container">
        <div class="profile-header">
          <img src="${mascotSrc}" alt="Mascot" class="profile-mascot" />
          <h2 class="profile-name">${data.playerName}</h2>
          <div class="profile-level">${level.emoji} ${I18n.name(level.name)} — Lv.${level.level}</div>
        </div>

        <div class="profile-stats-grid">
          <div class="profile-stat">
            <div class="profile-stat-value">${data.xp}</div>
            <div class="profile-stat-label">${I18n.t('total_xp')}</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${data.wordsLearned.length}</div>
            <div class="profile-stat-label">${I18n.t('total_words')}</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${data.quizzesCompleted}</div>
            <div class="profile-stat-label">${I18n.t('total_quizzes')}</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${data.bestStreak}</div>
            <div class="profile-stat-label">${I18n.t('best_streak')}</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${accuracy}%</div>
            <div class="profile-stat-label">${I18n.t('accuracy')}</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${data.speechAttempts}</div>
            <div class="profile-stat-label">🎤 ${I18n.t('speak')}</div>
          </div>
        </div>

        <h3 class="section-title">${I18n.t('profile_badges')} 🏅</h3>
        <div class="badges-grid">
          ${AppData.badges.map(badge => {
            const unlocked = data.badgesUnlocked.includes(badge.id);
            return `
              <div class="badge-item ${unlocked ? 'unlocked' : 'locked'}">
                <div class="badge-emoji">${unlocked ? badge.emoji : '🔒'}</div>
                <div class="badge-name">${I18n.name(badge.name)}</div>
                <div class="badge-desc">${I18n.name(badge.desc)}</div>
              </div>
            `;
          }).join('')}
        </div>

        <h3 class="section-title">${I18n.t('profile_settings')} ⚙️</h3>
        <div class="settings-section">
          <div class="setting-item" onclick="I18n.toggle()">
            <span class="setting-icon">🌐</span>
            <span class="setting-label">${I18n.t('language')}</span>
            <span class="setting-value">${I18n.currentLang === 'vi' ? '🇻🇳 Tiếng Việt' : '🇬🇧 English'}</span>
          </div>
          <div class="setting-item" onclick="App.changeMascot()">
            <span class="setting-icon">🐾</span>
            <span class="setting-label">${I18n.t('change_mascot')}</span>
            <span class="setting-value">${App.getMascotEmoji()}</span>
          </div>
          <div class="setting-item danger" onclick="App.resetProgress()">
            <span class="setting-icon">🗑️</span>
            <span class="setting-label">${I18n.t('reset_progress')}</span>
            <span class="setting-value">→</span>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Change mascot
   */
  changeMascot() {
    const mascots = ['robot', 'owl', 'fox'];
    const current = Progress.data.mascot;
    const next = mascots[(mascots.indexOf(current) + 1) % mascots.length];
    Progress.data.mascot = next;
    Progress.save();
    this.renderProfile();
    this.playSound('pop');
  },

  /**
   * Reset progress with confirmation
   */
  resetProgress() {
    if (confirm(I18n.t('reset_confirm'))) {
      Progress.reset();
      this.showScreen('welcome');
    }
  },

  // ========================
  // HELPERS
  // ========================

  getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return I18n.t('greeting_morning');
    if (hour < 18) return I18n.t('greeting_afternoon');
    return I18n.t('greeting_evening');
  },

  getMascotEmoji() {
    const map = { robot: '🤖', owl: '🦉', fox: '🦊' };
    return map[Progress.data?.mascot] || '🤖';
  },

  getMascotSrc() {
    return `assets/images/mascot-${Progress.data?.mascot || 'robot'}.png`;
  },

  // ========================
  // SOUND EFFECTS
  // ========================

  playSound(type) {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      switch (type) {
        case 'correct':
          osc.frequency.setValueAtTime(523, ctx.currentTime);
          osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
          osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.4);
          break;
        case 'wrong':
          osc.frequency.setValueAtTime(330, ctx.currentTime);
          osc.frequency.setValueAtTime(262, ctx.currentTime + 0.15);
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.3);
          break;
        case 'pop':
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.1);
          break;
        case 'flip':
          osc.frequency.setValueAtTime(600, ctx.currentTime);
          osc.frequency.setValueAtTime(800, ctx.currentTime + 0.05);
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.1);
          break;
        case 'swoosh':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(400, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.15);
          break;
        case 'celebration':
          [0, 0.1, 0.2, 0.3, 0.4].forEach((t, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.connect(g);
            g.connect(ctx.destination);
            o.frequency.setValueAtTime([523, 659, 784, 880, 1047][i], ctx.currentTime + t);
            g.gain.setValueAtTime(0.2, ctx.currentTime + t);
            g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + t + 0.15);
            o.start(ctx.currentTime + t);
            o.stop(ctx.currentTime + t + 0.15);
          });
          return; // Don't start the main oscillator
      }
    } catch (e) {
      // Audio not available, silently ignore
    }
  },

  // ========================
  // VISUAL EFFECTS
  // ========================

  /**
   * Show +XP floating text
   */
  showXPGain(amount) {
    const el = document.createElement('div');
    el.className = 'xp-float';
    el.textContent = `+${amount} XP`;
    el.style.left = Math.random() * 60 + 20 + '%';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  },

  /**
   * Show level up notification
   */
  showLevelUp(level) {
    const overlay = document.createElement('div');
    overlay.className = 'level-up-overlay';
    overlay.innerHTML = `
      <div class="level-up-card">
        <div class="level-up-emoji">${level.emoji}</div>
        <h2>Level Up!</h2>
        <p>${I18n.name(level.name)}</p>
      </div>
    `;
    document.body.appendChild(overlay);
    this.createConfetti();
    setTimeout(() => overlay.remove(), 3000);
  },

  /**
   * Show badge notification
   */
  showBadgeNotification(badges) {
    badges.forEach((badge, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'badge-notification';
        el.innerHTML = `
          <div class="badge-notif-emoji">${badge.emoji}</div>
          <div class="badge-notif-text">
            <div class="badge-notif-title">${I18n.t('badge_unlocked')}</div>
            <div class="badge-notif-name">${I18n.name(badge.name)}</div>
          </div>
        `;
        document.body.appendChild(el);
        this.playSound('celebration');
        setTimeout(() => {
          el.classList.add('removing');
          setTimeout(() => el.remove(), 500);
        }, 3000);
      }, i * 1000);
    });
  },

  /**
   * Create confetti effect
   */
  createConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#6C63FF', '#FF8A5C', '#A78BFA', '#EC4899', '#10B981'];
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);

    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animationDelay = Math.random() * 0.5 + 's';
      confetti.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
      container.appendChild(confetti);
    }

    setTimeout(() => container.remove(), 4000);
  },
};

// ========================
// START APP
// ========================
document.addEventListener('DOMContentLoaded', () => {
  // Ensure voices are loaded (needed for some browsers)
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }
  App.init();
});

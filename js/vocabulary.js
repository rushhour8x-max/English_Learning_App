/**
 * EnglishApp - Vocabulary / Flashcard Engine
 */
const Vocabulary = {
  currentTopic: null,
  currentWords: [],
  currentIndex: 0,
  isFlipped: false,

  /**
   * Start learning a topic
   */
  start(topicId) {
    this.currentTopic = AppData.topics.find(t => t.id === topicId);
    if (!this.currentTopic) return;

    // Shuffle words for variety
    this.currentWords = [...this.currentTopic.words].sort(() => Math.random() - 0.5);
    this.currentIndex = 0;
    this.isFlipped = false;

    this.render();
  },

  /**
   * Get current word
   */
  getCurrentWord() {
    return this.currentWords[this.currentIndex] || null;
  },

  /**
   * Flip the card
   */
  flip() {
    this.isFlipped = !this.isFlipped;
    const card = document.getElementById('flashcard');
    if (card) {
      card.classList.toggle('flipped', this.isFlipped);
    }
    // Play flip sound
    App.playSound('flip');
  },

  /**
   * Next card
   */
  next() {
    if (this.currentIndex < this.currentWords.length - 1) {
      this.currentIndex++;
      this.isFlipped = false;
      this.renderCard();
      App.playSound('swoosh');
    } else {
      this.showComplete();
    }
  },

  /**
   * Previous card
   */
  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.isFlipped = false;
      this.renderCard();
      App.playSound('swoosh');
    }
  },

  /**
   * Mark word as known
   */
  markKnown() {
    const word = this.getCurrentWord();
    if (word) {
      Progress.learnWord(word.id);
      const result = Progress.addXP(10);
      App.showXPGain(10);
      if (result.levelUp) {
        App.showLevelUp(result.newLevel);
      }
    }
    this.next();
    App.playSound('correct');
  },

  /**
   * Mark word for study again
   */
  markStudyAgain() {
    // Move this word to end of list for review
    const word = this.currentWords.splice(this.currentIndex, 1)[0];
    this.currentWords.push(word);
    this.isFlipped = false;
    this.renderCard();
    App.playSound('swoosh');
  },

  /**
   * Listen to current word
   */
  async listenWord() {
    const word = this.getCurrentWord();
    if (word) {
      const btn = document.getElementById('btn-listen');
      if (btn) btn.classList.add('pulsing');
      await Speech.speakWord(word.word);
      if (btn) btn.classList.remove('pulsing');
    }
  },

  /**
   * Listen to example sentence
   */
  async listenExample() {
    const word = this.getCurrentWord();
    if (word) {
      await Speech.speakSentence(word.example);
    }
  },

  /**
   * Practice pronunciation
   */
  async practiceSpeak() {
    const word = this.getCurrentWord();
    if (!word) return;

    const btn = document.getElementById('btn-speak');
    const feedback = document.getElementById('speech-feedback');
    if (!Speech.isSupported.stt) {
      if (feedback) {
        feedback.textContent = I18n.t('speech_not_supported');
        feedback.className = 'speech-feedback error';
      }
      return;
    }

    // Show listening state
    if (btn) {
      btn.classList.add('listening');
      btn.innerHTML = '<span class="mic-pulse"></span>🎤';
    }
    if (feedback) {
      feedback.textContent = I18n.t('speech_listening');
      feedback.className = 'speech-feedback listening';
    }

    try {
      const result = await Speech.checkPronunciation(word.word);
      Progress.recordSpeechAttempt();

      if (result.match) {
        if (feedback) {
          feedback.textContent = I18n.t('speech_correct') + ' ✨';
          feedback.className = 'speech-feedback correct';
        }
        App.playSound('correct');
        Progress.addXP(5);
        App.showXPGain(5);
      } else {
        if (feedback) {
          feedback.textContent = I18n.t('speech_try_again');
          feedback.className = 'speech-feedback wrong';
        }
        App.playSound('wrong');
      }
    } catch (e) {
      if (feedback) {
        feedback.textContent = e.message === 'no-speech' ? I18n.t('speech_try_again') : I18n.t('error');
        feedback.className = 'speech-feedback error';
      }
    }

    if (btn) {
      btn.classList.remove('listening');
      btn.innerHTML = '🎤 ' + I18n.t('speak');
    }

    // Clear feedback after 3 seconds
    setTimeout(() => {
      if (feedback) {
        feedback.textContent = '';
        feedback.className = 'speech-feedback';
      }
    }, 3000);
  },

  /**
   * Render the learn screen
   */
  render() {
    const screen = document.getElementById('screen-learn');
    if (!screen) return;

    screen.innerHTML = `
      <div class="learn-container">
        <div class="learn-header">
          <button class="btn-back" onclick="App.showScreen('topics')">
            ← ${I18n.t('back_to_topics')}
          </button>
          <div class="learn-topic-name">
            <span class="topic-emoji">${this.currentTopic.emoji}</span>
            ${I18n.name(this.currentTopic.name)}
          </div>
          <div class="learn-progress-text">
            <span id="card-counter">${this.currentIndex + 1}</span> ${I18n.t('card_of')} ${this.currentWords.length}
          </div>
        </div>

        <div class="learn-progress-bar">
          <div class="learn-progress-fill" id="learn-progress-fill" style="width: ${((this.currentIndex) / this.currentWords.length) * 100}%"></div>
        </div>

        <div class="flashcard-wrapper" onclick="Vocabulary.flip()">
          <div class="flashcard" id="flashcard">
            <div class="flashcard-front" id="flashcard-front"></div>
            <div class="flashcard-back" id="flashcard-back"></div>
          </div>
        </div>

        <div id="speech-feedback" class="speech-feedback"></div>

        <div class="learn-actions">
          <button class="btn-action btn-listen" id="btn-listen" onclick="event.stopPropagation(); Vocabulary.listenWord()">
            🔊 ${I18n.t('listen')}
          </button>
          <button class="btn-action btn-speak" id="btn-speak" onclick="event.stopPropagation(); Vocabulary.practiceSpeak()">
            🎤 ${I18n.t('speak')}
          </button>
        </div>

        <div class="learn-nav">
          <button class="btn-study-again" onclick="Vocabulary.markStudyAgain()">
            🔄 ${I18n.t('study_again')}
          </button>
          <button class="btn-know-it" onclick="Vocabulary.markKnown()">
            ${I18n.t('know_it')}
          </button>
        </div>

        <div class="learn-hint">${I18n.t('tap_to_flip')}</div>
      </div>
    `;

    this.renderCard();
  },

  /**
   * Render current card content
   */
  renderCard() {
    const word = this.getCurrentWord();
    if (!word) return;

    const front = document.getElementById('flashcard-front');
    const back = document.getElementById('flashcard-back');
    const card = document.getElementById('flashcard');
    const counter = document.getElementById('card-counter');
    const progressFill = document.getElementById('learn-progress-fill');

    if (card) {
      card.classList.remove('flipped');
      this.isFlipped = false;
      // Trigger entrance animation
      card.classList.remove('card-enter');
      void card.offsetWidth;
      card.classList.add('card-enter');
    }

    if (front) {
      front.innerHTML = `
        <div class="card-emoji">${word.emoji}</div>
        <div class="card-word">${word.word}</div>
        <div class="card-phonetic">${word.phonetic}</div>
      `;
    }

    if (back) {
      back.innerHTML = `
        <div class="card-meaning">${word.meaning}</div>
        <div class="card-divider"></div>
        <div class="card-example">
          <div class="example-label">${I18n.t('example')}:</div>
          <div class="example-en" onclick="event.stopPropagation(); Vocabulary.listenExample()">${word.example} 🔊</div>
          <div class="example-vi">${word.example_vi}</div>
        </div>
      `;
    }

    if (counter) counter.textContent = this.currentIndex + 1;
    if (progressFill) {
      progressFill.style.width = `${((this.currentIndex) / this.currentWords.length) * 100}%`;
    }
  },

  /**
   * Show completion screen
   */
  showComplete() {
    const screen = document.getElementById('screen-learn');
    if (!screen) return;

    const topicProgress = Progress.getTopicProgress(this.currentTopic.id);
    App.playSound('celebration');
    App.createConfetti();

    screen.innerHTML = `
      <div class="complete-container">
        <div class="complete-mascot">${App.getMascotEmoji()}</div>
        <h2 class="complete-title">${I18n.t('quiz_great')}</h2>
        <p class="complete-subtitle">${I18n.name(this.currentTopic.name)} — ${topicProgress}%</p>

        <div class="complete-stats">
          <div class="stat-card">
            <div class="stat-value">${this.currentWords.length}</div>
            <div class="stat-label">${I18n.t('words_learned')}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">+${this.currentWords.length * 10}</div>
            <div class="stat-label">${I18n.t('xp_points')}</div>
          </div>
        </div>

        <div class="complete-actions">
          <button class="btn-primary" onclick="Quiz.start('${this.currentTopic.id}')">
            ${I18n.t('quiz')} 📝
          </button>
          <button class="btn-secondary" onclick="App.showScreen('topics')">
            ${I18n.t('back_to_topics')}
          </button>
        </div>
      </div>
    `;
  }
};

/**
 * EnglishApp - Quiz Engine
 * Multiple quiz types: meaning, listening, image matching, fill-in-blank
 */
const Quiz = {
  currentTopic: null,
  questions: [],
  currentIndex: 0,
  score: 0,
  totalQuestions: 8,
  answered: false,

  /**
   * Start a quiz for a topic
   */
  start(topicId) {
    this.currentTopic = AppData.topics.find(t => t.id === topicId);
    if (!this.currentTopic) return;

    this.questions = this.generateQuestions();
    this.currentIndex = 0;
    this.score = 0;
    this.answered = false;

    App.showScreen('quiz');
    this.render();
  },

  /**
   * Generate quiz questions from topic words
   */
  generateQuestions() {
    const words = [...this.currentTopic.words].sort(() => Math.random() - 0.5);
    const questions = [];
    const types = ['meaning', 'listen', 'image', 'fill'];
    const count = Math.min(this.totalQuestions, words.length);

    for (let i = 0; i < count; i++) {
      const word = words[i];
      const type = types[i % types.length];
      const distractors = this.getDistractors(word, 3);

      questions.push({
        word,
        type,
        distractors,
      });
    }

    return questions;
  },

  /**
   * Get random wrong answers from same topic
   */
  getDistractors(correctWord, count) {
    const others = this.currentTopic.words
      .filter(w => w.id !== correctWord.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
    return others;
  },

  /**
   * Render current question
   */
  render() {
    const screen = document.getElementById('screen-quiz');
    if (!screen) return;

    const q = this.questions[this.currentIndex];
    if (!q) return;

    screen.innerHTML = `
      <div class="quiz-container">
        <div class="quiz-header">
          <button class="btn-back" onclick="App.showScreen('topics')">✕</button>
          <div class="quiz-progress-info">
            ${I18n.t('quiz_question')} ${this.currentIndex + 1}/${this.questions.length}
          </div>
          <div class="quiz-score-display">
            ⭐ ${this.score}
          </div>
        </div>

        <div class="quiz-progress-bar">
          <div class="quiz-progress-fill" style="width: ${(this.currentIndex / this.questions.length) * 100}%"></div>
        </div>

        <div class="quiz-content" id="quiz-content">
          ${this.renderQuestion(q)}
        </div>
      </div>
    `;

    // Auto-play audio for listen type
    if (q.type === 'listen') {
      setTimeout(() => Speech.speakWord(q.word.word), 500);
    }
  },

  /**
   * Render question by type
   */
  renderQuestion(q) {
    switch (q.type) {
      case 'meaning': return this.renderMeaning(q);
      case 'listen': return this.renderListen(q);
      case 'image': return this.renderImage(q);
      case 'fill': return this.renderFill(q);
      default: return this.renderMeaning(q);
    }
  },

  /**
   * Type: What does this word mean?
   */
  renderMeaning(q) {
    const options = this.shuffleOptions(q.word, q.distractors);
    return `
      <div class="quiz-type-label">${I18n.t('quiz_type_meaning')}</div>
      <div class="quiz-question-card">
        <div class="quiz-word-display">${q.word.emoji}</div>
        <div class="quiz-word-text">${q.word.word}</div>
        <div class="quiz-word-phonetic">${q.word.phonetic}</div>
        <button class="btn-quiz-listen" onclick="Speech.speakWord('${q.word.word}')">🔊</button>
      </div>
      <div class="quiz-options" id="quiz-options">
        ${options.map(opt => `
          <button class="quiz-option" data-correct="${opt.id === q.word.id}" onclick="Quiz.checkAnswer(this, ${opt.id === q.word.id})">
            ${opt.meaning}
          </button>
        `).join('')}
      </div>
    `;
  },

  /**
   * Type: Listen and choose the correct word
   */
  renderListen(q) {
    const options = this.shuffleOptions(q.word, q.distractors);
    return `
      <div class="quiz-type-label">${I18n.t('quiz_type_listen')}</div>
      <div class="quiz-question-card listen-card">
        <button class="btn-quiz-listen-big" onclick="Speech.speakWord('${q.word.word}')">
          <span class="listen-icon">🔊</span>
          <span>${I18n.t('listen')}</span>
        </button>
      </div>
      <div class="quiz-options" id="quiz-options">
        ${options.map(opt => `
          <button class="quiz-option" data-correct="${opt.id === q.word.id}" onclick="Quiz.checkAnswer(this, ${opt.id === q.word.id})">
            <span class="option-emoji">${opt.emoji}</span>
            <span>${opt.word}</span>
          </button>
        `).join('')}
      </div>
    `;
  },

  /**
   * Type: Match the emoji/picture to the word
   */
  renderImage(q) {
    const options = this.shuffleOptions(q.word, q.distractors);
    return `
      <div class="quiz-type-label">${I18n.t('quiz_type_image')}</div>
      <div class="quiz-question-card">
        <div class="quiz-emoji-big">${q.word.emoji}</div>
      </div>
      <div class="quiz-options" id="quiz-options">
        ${options.map(opt => `
          <button class="quiz-option" data-correct="${opt.id === q.word.id}" onclick="Quiz.checkAnswer(this, ${opt.id === q.word.id})">
            ${opt.word}
          </button>
        `).join('')}
      </div>
    `;
  },

  /**
   * Type: Fill in the blank
   */
  renderFill(q) {
    const sentence = q.word.example.replace(new RegExp(q.word.word, 'i'), '______');
    const options = this.shuffleOptions(q.word, q.distractors);
    return `
      <div class="quiz-type-label">${I18n.t('quiz_type_fill')}</div>
      <div class="quiz-question-card">
        <div class="quiz-fill-sentence">"${sentence}"</div>
        <div class="quiz-fill-hint">${q.word.example_vi}</div>
      </div>
      <div class="quiz-options" id="quiz-options">
        ${options.map(opt => `
          <button class="quiz-option" data-correct="${opt.id === q.word.id}" onclick="Quiz.checkAnswer(this, ${opt.id === q.word.id})">
            ${opt.word}
          </button>
        `).join('')}
      </div>
    `;
  },

  /**
   * Shuffle correct answer with distractors
   */
  shuffleOptions(correct, distractors) {
    return [correct, ...distractors].sort(() => Math.random() - 0.5);
  },

  /**
   * Check selected answer
   */
  checkAnswer(button, isCorrect) {
    if (this.answered) return;
    this.answered = true;

    const q = this.questions[this.currentIndex];
    const allOptions = document.querySelectorAll('.quiz-option');

    // Highlight correct/wrong
    allOptions.forEach(opt => {
      opt.disabled = true;
      if (opt.dataset.correct === 'true') {
        opt.classList.add('correct');
      }
    });

    if (isCorrect) {
      button.classList.add('correct');
      this.score += 1;
      Progress.recordAnswer(q.word.id, true);
      Progress.addXP(20);
      App.playSound('correct');
      App.showXPGain(20);
      this.showFeedback(true);
    } else {
      button.classList.add('wrong');
      Progress.recordAnswer(q.word.id, false);
      App.playSound('wrong');
      this.showFeedback(false);
    }

    // Auto-advance after delay
    setTimeout(() => {
      this.nextQuestion();
    }, 1800);
  },

  /**
   * Show correct/wrong feedback
   */
  showFeedback(isCorrect) {
    const content = document.getElementById('quiz-content');
    if (!content) return;

    const feedback = document.createElement('div');
    feedback.className = `quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`;
    feedback.innerHTML = `
      <span class="feedback-icon">${isCorrect ? '✅' : '❌'}</span>
      <span class="feedback-text">${isCorrect ? I18n.t('quiz_correct') : I18n.t('quiz_wrong')}</span>
    `;
    content.appendChild(feedback);
  },

  /**
   * Next question
   */
  nextQuestion() {
    this.currentIndex++;
    this.answered = false;

    if (this.currentIndex >= this.questions.length) {
      this.showResults();
    } else {
      this.render();
    }
  },

  /**
   * Show quiz results
   */
  showResults() {
    const total = this.questions.length;
    const percentage = Math.round((this.score / total) * 100);
    const stars = percentage >= 90 ? 3 : (percentage >= 60 ? 2 : (percentage >= 30 ? 1 : 0));

    Progress.completeQuiz(this.currentTopic.id, this.score, total);

    let message = '';
    if (percentage === 100) message = I18n.t('quiz_perfect');
    else if (percentage >= 70) message = I18n.t('quiz_great');
    else if (percentage >= 40) message = I18n.t('quiz_good');
    else message = I18n.t('quiz_keep_going');

    App.playSound('celebration');
    if (percentage >= 70) App.createConfetti();

    const screen = document.getElementById('screen-quiz');
    if (!screen) return;

    screen.innerHTML = `
      <div class="quiz-results">
        <div class="results-mascot">${App.getMascotEmoji()}</div>
        <h2 class="results-title">${I18n.t('quiz_complete')}</h2>
        <p class="results-message">${message}</p>

        <div class="results-stars">
          ${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}
        </div>

        <div class="results-score">
          <div class="score-circle">
            <div class="score-number">${percentage}%</div>
            <div class="score-detail">${this.score}/${total}</div>
          </div>
        </div>

        <div class="results-xp">
          +${this.score * 20} ${I18n.t('xp_points')}
        </div>

        <div class="results-actions">
          <button class="btn-primary" onclick="Quiz.start('${this.currentTopic.id}')">
            🔄 ${I18n.t('play_again')}
          </button>
          <button class="btn-secondary" onclick="App.showScreen('topics')">
            ${I18n.t('back_to_topics')}
          </button>
        </div>
      </div>
    `;
  }
};

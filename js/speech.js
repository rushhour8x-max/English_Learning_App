/**
 * EnglishApp - Speech Module
 * Text-to-Speech (TTS) and Speech-to-Text (STT) using Web Speech API
 */
const Speech = {
  synth: window.speechSynthesis || null,
  recognition: null,
  isListening: false,
  isSupported: {
    tts: !!window.speechSynthesis,
    stt: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  },

  /**
   * Initialize speech engines
   */
  init() {
    // Setup Speech Recognition
    if (this.isSupported.stt) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'en-US';
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 3;
    }
  },

  /**
   * Speak text using TTS
   */
  speak(text, options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.isSupported.tts) {
        reject(new Error('TTS not supported'));
        return;
      }

      // Cancel any ongoing speech
      this.synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.lang || 'en-US';
      utterance.rate = options.rate || 0.85; // Slightly slower for children
      utterance.pitch = options.pitch || 1.1; // Slightly higher for friendliness
      utterance.volume = options.volume || 1;

      // Try to find a good English voice
      const voices = this.synth.getVoices();
      const preferredVoice = voices.find(v =>
        v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Samantha'))
      ) || voices.find(v => v.lang.startsWith('en'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = (e) => reject(e);

      this.synth.speak(utterance);
    });
  },

  /**
   * Speak a word slowly (for learning)
   */
  speakWord(word) {
    return this.speak(word, { rate: 0.7, pitch: 1.0 });
  },

  /**
   * Speak a sentence at normal speed
   */
  speakSentence(sentence) {
    return this.speak(sentence, { rate: 0.85, pitch: 1.0 });
  },

  /**
   * Listen for speech (STT)
   * Returns promise with transcript
   */
  listen(timeout = 5000) {
    return new Promise((resolve, reject) => {
      if (!this.isSupported.stt) {
        reject(new Error('STT not supported'));
        return;
      }

      if (this.isListening) {
        this.recognition.stop();
      }

      this.isListening = true;

      let timeoutId = setTimeout(() => {
        this.recognition.stop();
        this.isListening = false;
        reject(new Error('timeout'));
      }, timeout);

      this.recognition.onresult = (event) => {
        clearTimeout(timeoutId);
        this.isListening = false;
        const results = [];
        for (let i = 0; i < event.results[0].length; i++) {
          results.push({
            transcript: event.results[0][i].transcript.trim().toLowerCase(),
            confidence: event.results[0][i].confidence,
          });
        }
        resolve(results);
      };

      this.recognition.onerror = (event) => {
        clearTimeout(timeoutId);
        this.isListening = false;
        if (event.error === 'no-speech') {
          reject(new Error('no-speech'));
        } else {
          reject(new Error(event.error));
        }
      };

      this.recognition.onend = () => {
        clearTimeout(timeoutId);
        this.isListening = false;
      };

      try {
        this.recognition.start();
      } catch (e) {
        this.isListening = false;
        reject(e);
      }
    });
  },

  /**
   * Stop listening
   */
  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  },

  /**
   * Compare spoken word with target
   * Returns { match: boolean, confidence: number, transcript: string }
   */
  async checkPronunciation(targetWord) {
    try {
      const results = await this.listen(6000);
      const target = targetWord.toLowerCase().trim();

      for (const result of results) {
        if (result.transcript === target || result.transcript.includes(target)) {
          return {
            match: true,
            confidence: result.confidence,
            transcript: result.transcript,
          };
        }
      }

      // Check partial match
      const bestResult = results[0];
      const similarity = this.similarity(bestResult.transcript, target);

      return {
        match: similarity > 0.7,
        confidence: similarity,
        transcript: bestResult.transcript,
      };
    } catch (e) {
      return {
        match: false,
        confidence: 0,
        transcript: '',
        error: e.message,
      };
    }
  },

  /**
   * Simple string similarity (Dice coefficient)
   */
  similarity(str1, str2) {
    if (str1 === str2) return 1;
    if (str1.length < 2 || str2.length < 2) return 0;

    const bigrams1 = new Set();
    for (let i = 0; i < str1.length - 1; i++) {
      bigrams1.add(str1.substring(i, i + 2));
    }

    let intersection = 0;
    for (let i = 0; i < str2.length - 1; i++) {
      if (bigrams1.has(str2.substring(i, i + 2))) {
        intersection++;
      }
    }

    return (2.0 * intersection) / (str1.length + str2.length - 2);
  },

  /**
   * Stop any current speech
   */
  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
    this.stopListening();
  }
};

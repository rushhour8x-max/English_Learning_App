/**
 * EnglishApp - Internationalization (i18n)
 * Bilingual support: Vietnamese / English
 */
const I18n = {
  currentLang: 'vi',

  translations: {
    // App general
    app_name: { en: 'FunLearn English', vi: 'Học Tiếng Anh Vui' },
    app_tagline: { en: 'Learn English with fun!', vi: 'Học tiếng Anh thật vui!' },

    // Welcome screen
    welcome_title: { en: 'Welcome!', vi: 'Chào mừng!' },
    welcome_subtitle: { en: 'Choose your learning buddy', vi: 'Chọn bạn đồng hành' },
    choose_robot: { en: 'Robo', vi: 'Robo' },
    choose_owl: { en: 'Owly', vi: 'Cú mèo' },
    choose_fox: { en: 'Foxy', vi: 'Cáo con' },
    robot_desc: { en: 'Smart & helpful', vi: 'Thông minh & hay giúp' },
    owl_desc: { en: 'Wise & patient', vi: 'Thông thái & kiên nhẫn' },
    fox_desc: { en: 'Fun & playful', vi: 'Vui nhộn & tinh nghịch' },
    enter_name: { en: "What's your name?", vi: 'Tên của bạn là gì?' },
    name_placeholder: { en: 'Your name...', vi: 'Nhập tên...' },
    start_learning: { en: "Let's Go!", vi: 'Bắt đầu!' },

    // Home screen
    greeting_morning: { en: 'Good morning', vi: 'Chào buổi sáng' },
    greeting_afternoon: { en: 'Good afternoon', vi: 'Chào buổi chiều' },
    greeting_evening: { en: 'Good evening', vi: 'Chào buổi tối' },
    home_subtitle: { en: 'What do you want to learn today?', vi: 'Hôm nay bạn muốn học gì?' },
    daily_streak: { en: 'Day Streak', vi: 'Ngày liên tục' },
    words_learned: { en: 'Words', vi: 'Từ vựng' },
    level: { en: 'Level', vi: 'Cấp độ' },
    xp_points: { en: 'XP', vi: 'Điểm' },
    topics: { en: 'Topics', vi: 'Chủ đề' },
    continue_learning: { en: 'Continue', vi: 'Tiếp tục' },
    new_topic: { en: 'New', vi: 'Mới' },
    completed: { en: 'Done!', vi: 'Xong!' },

    // Learn screen (flashcards)
    learn: { en: 'Learn', vi: 'Học' },
    learn_title: { en: 'Flashcards', vi: 'Thẻ ghi nhớ' },
    tap_to_flip: { en: 'Tap to flip', vi: 'Chạm để lật' },
    know_it: { en: 'Know it! ✓', vi: 'Biết rồi! ✓' },
    study_again: { en: 'Study again', vi: 'Học lại' },
    card_of: { en: 'of', vi: 'trên' },
    listen: { en: 'Listen', vi: 'Nghe' },
    speak: { en: 'Speak', vi: 'Nói' },
    example: { en: 'Example', vi: 'Ví dụ' },
    phonetic: { en: 'Pronunciation', vi: 'Phiên âm' },

    // Quiz screen
    quiz: { en: 'Quiz', vi: 'Kiểm tra' },
    quiz_title: { en: 'Test your knowledge', vi: 'Kiểm tra kiến thức' },
    quiz_question: { en: 'Question', vi: 'Câu hỏi' },
    quiz_score: { en: 'Score', vi: 'Điểm' },
    quiz_correct: { en: 'Correct!', vi: 'Đúng rồi!' },
    quiz_wrong: { en: 'Try again!', vi: 'Thử lại!' },
    quiz_complete: { en: 'Quiz Complete!', vi: 'Hoàn thành!' },
    quiz_your_score: { en: 'Your score', vi: 'Điểm của bạn' },
    quiz_perfect: { en: 'Perfect! Amazing!', vi: 'Hoàn hảo! Tuyệt vời!' },
    quiz_great: { en: 'Great job!', vi: 'Làm tốt lắm!' },
    quiz_good: { en: 'Good effort!', vi: 'Cố gắng tốt!' },
    quiz_keep_going: { en: 'Keep practicing!', vi: 'Tiếp tục luyện tập!' },
    next_question: { en: 'Next', vi: 'Tiếp' },
    play_again: { en: 'Play Again', vi: 'Chơi lại' },
    back_to_topics: { en: 'Back to Topics', vi: 'Về chủ đề' },

    // Quiz types
    quiz_type_listen: { en: '🎧 Listen & Choose', vi: '🎧 Nghe & Chọn' },
    quiz_type_meaning: { en: '📖 What does it mean?', vi: '📖 Nghĩa là gì?' },
    quiz_type_image: { en: '🖼️ Match the picture', vi: '🖼️ Ghép hình' },
    quiz_type_fill: { en: '✏️ Fill in the blank', vi: '✏️ Điền vào chỗ trống' },
    quiz_type_speak: { en: '🎤 Say the word', vi: '🎤 Nói từ này' },

    // Profile screen
    profile: { en: 'Profile', vi: 'Hồ sơ' },
    profile_stats: { en: 'My Stats', vi: 'Thống kê' },
    profile_badges: { en: 'My Badges', vi: 'Huy hiệu' },
    profile_settings: { en: 'Settings', vi: 'Cài đặt' },
    total_xp: { en: 'Total XP', vi: 'Tổng điểm' },
    total_words: { en: 'Words Learned', vi: 'Từ đã học' },
    total_quizzes: { en: 'Quizzes Done', vi: 'Quiz hoàn thành' },
    best_streak: { en: 'Best Streak', vi: 'Chuỗi cao nhất' },
    accuracy: { en: 'Accuracy', vi: 'Độ chính xác' },
    badge_locked: { en: 'Locked', vi: 'Chưa mở' },
    badge_unlocked: { en: 'Unlocked!', vi: 'Đã mở!' },
    reset_progress: { en: 'Reset Progress', vi: 'Đặt lại tiến trình' },
    reset_confirm: { en: 'Are you sure? This cannot be undone!', vi: 'Bạn có chắc không? Không thể hoàn tác!' },
    language: { en: 'Language', vi: 'Ngôn ngữ' },
    change_mascot: { en: 'Change Buddy', vi: 'Đổi bạn đồng hành' },

    // Navigation
    nav_home: { en: 'Home', vi: 'Trang chủ' },
    nav_learn: { en: 'Learn', vi: 'Học' },
    nav_quiz: { en: 'Quiz', vi: 'Quiz' },
    nav_profile: { en: 'Profile', vi: 'Hồ sơ' },

    // Speech
    speech_listening: { en: 'Listening...', vi: 'Đang nghe...' },
    speech_say: { en: 'Say:', vi: 'Hãy nói:' },
    speech_correct: { en: 'Great pronunciation!', vi: 'Phát âm tuyệt vời!' },
    speech_try_again: { en: "Almost! Let's try again.", vi: 'Gần đúng rồi! Thử lại nhé.' },
    speech_not_supported: { en: 'Speech not supported in this browser', vi: 'Trình duyệt không hỗ trợ giọng nói' },

    // General
    loading: { en: 'Loading...', vi: 'Đang tải...' },
    error: { en: 'Oops!', vi: 'Ối!' },
    close: { en: 'Close', vi: 'Đóng' },
    cancel: { en: 'Cancel', vi: 'Hủy' },
    confirm: { en: 'Confirm', vi: 'Xác nhận' },
    yes: { en: 'Yes', vi: 'Có' },
    no: { en: 'No', vi: 'Không' },
    ok: { en: 'OK', vi: 'OK' },
  },

  /**
   * Get translation by key
   */
  t(key) {
    const entry = this.translations[key];
    if (!entry) return key;
    return entry[this.currentLang] || entry['en'] || key;
  },

  /**
   * Set language
   */
  setLang(lang) {
    this.currentLang = lang;
    localStorage.setItem('ela_lang', lang);
    document.documentElement.lang = lang;
    // Dispatch event for components to update
    document.dispatchEvent(new CustomEvent('langChanged', { detail: { lang } }));
  },

  /**
   * Initialize language from localStorage
   */
  init() {
    const saved = localStorage.getItem('ela_lang');
    if (saved) {
      this.currentLang = saved;
    }
    document.documentElement.lang = this.currentLang;
  },

  /**
   * Toggle language
   */
  toggle() {
    this.setLang(this.currentLang === 'vi' ? 'en' : 'vi');
  },

  /**
   * Get localized name from {en, vi} object
   */
  name(obj) {
    if (!obj) return '';
    return obj[this.currentLang] || obj['en'] || '';
  }
};

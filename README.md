# 📱 FunLearn English — Học Tiếng Anh Vui

> Ứng dụng học tiếng Anh gamified cho trẻ em 6-10 tuổi, hỗ trợ AI, luyện phát âm, và tích hợp robot mini ESP32.

[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-blue)](https://rushhour8x-max.github.io/English_Learning_App/)
[![Platform](https://img.shields.io/badge/Platform-Web%20|%20Android%20|%20iOS-green)](.)
[![License](https://img.shields.io/badge/License-MIT-yellow)](.)

## 🌟 Tính năng

### Phase 1 — MVP (Hiện tại)
- 🎮 Giao diện **gamified** phù hợp trẻ 6-10 tuổi
- 🐱 **3 mascot** để chọn: Robot, Cú mèo, Cáo con
- 📚 **10 chủ đề** với ~130 từ vựng (Màu sắc, Động vật, Đồ ăn, Gia đình, Số đếm, Ngôi nhà, Trường học, Thời tiết, Quần áo, Phương tiện)
- 🃏 **Flashcard 3D** — lật thẻ để học từ
- 📝 **4 loại Quiz** — Nghĩa, Nghe, Ghép hình, Điền từ
- 🔊 **Phát âm** — Text-to-Speech cho từng từ/câu
- 🎤 **Luyện nói** — Speech Recognition (Web Speech API)
- ⭐ **XP & Badges** — hệ thống điểm, huy hiệu, streak
- 📊 **Level** — 7 cấp độ từ Người mới → Huyền thoại
- 🌐 **Song ngữ** — giao diện Tiếng Việt / English
- 📱 **PWA** — cài đặt trên Android/iOS như app native
- 🌙 **Offline** — hoạt động không cần Internet (Service Worker)

### Phase 2 — AI (Sắp tới)
- 🤖 AI Chatbot hội thoại (OpenAI GPT)
- 🎤 Đánh giá phát âm nâng cao (Whisper API)
- 📈 Adaptive learning (tự điều chỉnh độ khó)

### Phase 3 — Backend (Dự kiến)
- 👩‍🏫 Teacher Dashboard
- 👤 Quản lý lớp/học sinh
- 📊 Báo cáo tiến trình

### Phase 4 — Hardware Integration
- 🤖 Tích hợp Robo Mini (ESP32 + LED face)
- 📱 React Native mobile app

## 📁 Cấu trúc

```
English_Learning_App/
├── index.html              # SPA - toàn bộ giao diện
├── manifest.json           # PWA manifest
├── sw.js                   # Service Worker (offline)
├── css/
│   └── style.css           # Design system + components
├── js/
│   ├── data.js             # 10 chủ đề, ~130 từ vựng
│   ├── i18n.js             # Song ngữ VI/EN
│   ├── progress.js         # XP, streak, badges
│   ├── speech.js           # TTS + STT
│   ├── vocabulary.js       # Flashcard engine
│   ├── quiz.js             # Quiz engine (4 loại)
│   └── app.js              # Main controller
├── assets/
│   └── images/
│       ├── mascot-robot.png
│       ├── mascot-owl.png
│       └── mascot-fox.png
└── README.md
```

## 🚀 Chạy local

```bash
# Cách 1: dùng serve
npx serve .

# Cách 2: dùng Live Server trong VS Code
# Click chuột phải index.html → Open with Live Server

# Cách 3: dùng Python
python -m http.server 3000
```

Mở trình duyệt: http://localhost:3000

## 📱 Cài đặt trên điện thoại (PWA)

1. Mở app trên Chrome mobile
2. Chrome sẽ hiển thị banner "Thêm vào màn hình chính"
3. Hoặc: Menu (⋮) → "Thêm vào màn hình chính"
4. App sẽ hoạt động như app native, có icon riêng

## 🎨 Screenshots

| Welcome | Home | Flashcard | Quiz |
|---------|------|-----------|------|
| Chọn mascot | Topic grid | 3D flip | 4 types |

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML5 + CSS3 + JavaScript (ES6+)
- **Fonts:** Google Fonts (Fredoka + Nunito)
- **Speech:** Web Speech API (SpeechSynthesis + SpeechRecognition)
- **Audio:** Web Audio API (sound effects)
- **Storage:** localStorage (progress offline)
- **PWA:** manifest.json + Service Worker
- **Hosting:** GitHub Pages

## 🤖 Tích hợp Robo Mini (ESP32)

Dự kiến Phase 4 — ESP32 + LED matrix hiển thị khuôn mặt robot:
- 😊 Vui khi trả lời đúng
- 😢 Buồn khi trả lời sai
- 🤔 Đang suy nghĩ khi chờ trả lời
- 🗣️ Đang nói khi phát âm

Kết nối: Web Bluetooth API hoặc WebSocket qua WiFi

## 📝 License

MIT © 2026

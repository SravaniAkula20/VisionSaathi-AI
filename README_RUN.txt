# VisionSaathi AI ♿
### AI-Powered Multilingual Accessibility Assistant

**VisionSaathi AI** is an AI-powered accessibility assistant designed to help visually impaired individuals and citizens understand their surroundings and important documents through intelligent vision, document analysis, and multilingual voice interaction.

Our goal is to make information more accessible, understandable, and actionable for everyone.

---

## 🌟 Problem Statement

Visually impaired individuals and many citizens face difficulties in accessing and understanding:

- Everyday surroundings and objects
- Important documents such as bank letters, rental agreements, and government notices
- Complex legal and financial language
- Deadlines, penalties, and required actions hidden in documents
- Information that is not available in their preferred language

Traditional accessibility tools often provide limited document understanding and lack actionable guidance.

## 💡 Our Solution

VisionSaathi AI combines computer vision, OCR, generative AI, and multilingual speech technology to provide an accessible, voice-first experience.

Users can capture an image, upload a document, or interact through voice to receive understandable information in their preferred language.

## ✨ Key Features

### 👁️ AI Scene Understanding
- Capture images using a camera or upload an image.
- Identify and describe objects and surroundings.
- Provide understandable descriptions through AI.
- Deliver results in English, Hindi, and Telugu.

### 📄 Intelligent Document Understanding
- Upload document images or PDFs.
- Extract text using OCR and PDF text extraction.
- Generate simplified explanations of complex documents.
- Identify important information and required actions.
- Extract deadlines, amounts, and document checklists.
- Highlight risks such as penalties, hidden charges, and auto-renewal clauses.
- Link explanations to supporting source text to improve transparency.

### 🔊 Multilingual Voice Assistance
- Support English, Hindi, and Telugu.
- Convert AI-generated explanations into speech.
- Provide a voice-first accessibility experience.

### ⏰ Smart Deadline Reminders
- Identify important deadlines in documents.
- Save extracted deadlines as reminders.
- Support advance reminders before deadlines.
- View and manage saved reminders.

### ♿ Accessibility-Focused Design
- Simple and user-friendly interface.
- Voice-oriented interaction.
- Designed to support users with visual accessibility needs.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User: Camera / Image / PDF / Voice] --> B[Frontend: HTML CSS JavaScript]
    B --> C[FastAPI Backend]
    C --> D[OCR & PDF Text Extraction]
    C --> E[Gemini AI]
    C --> F[Sarvam AI Speech]
    C --> G[SQLite Reminder System]
    D --> E
    E --> H[Document Summary & Checklist]
    E --> I[Risk & Deadline Extraction]
    E --> J[Scene Description]
    H --> F
    I --> G
    J --> F
    F --> K[Multilingual Voice Output]
    G --> L[Reminder Dashboard]
    K --> B
    L --> B
```

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| AI Vision & Analysis | Google Gemini |
| OCR | PaddleOCR |
| PDF Processing | pypdf |
| Speech Generation | Sarvam AI |
| Database | SQLite |
| API Server | Uvicorn |

## 🌐 Supported Languages

- 🇮🇳 English
- 🇮🇳 Hindi
- 🇮🇳 Telugu

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Git
- Gemini API Key
- Sarvam AI API Key

### Installation

Clone the repository:

```bash
git clone https://github.com/SravaniAkula20/VisionSaathi-AI.git
```

Navigate to the backend:

```bash
cd VisionSaathi-AI/backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your API keys in a `.env` file according to the environment variables used by the project.

Start the server:

```bash
python -m uvicorn app.main:app --reload
```

Open the application:

http://127.0.0.1:8000/

## 🎯 Project Impact

VisionSaathi AI aims to:

- Improve access to everyday information for visually impaired individuals.
- Make complex documents easier to understand.
- Reduce the risk of missing important deadlines.
- Support multilingual accessibility.
- Promote independence through AI-powered assistance.

## 🔮 Future Enhancements

- Real-time voice-based navigation assistance.
- Improved scanned PDF processing.
- Secure document storage and sharing.
- Family assistance and accessibility support.
- Expanded regional language support.
- Enhanced accuracy evaluation and accessibility testing.

## 👩‍💻 Project Information

**Project Name:** VisionSaathi AI  
**Category:** Artificial Intelligence | Accessibility | Assistive Technology  
**Event:** HackWithAditya 2026 – Phase 2

## ❤️ Our Vision

*Making information accessible, understandable, and empowering through AI.*

---

**VisionSaathi AI — See, Understand, and Access the World.**

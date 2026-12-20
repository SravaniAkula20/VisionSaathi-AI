# VisionSaathi AI ♿
### AI-Powered Multilingual Accessibility Assistant

**VisionSaathi AI** is an AI-powered accessibility assistant designed to help visually impaired individuals and citizens understand their surroundings and important documents through intelligent vision, document analysis, and multilingual voice interaction.

Our goal is to make information more accessible, understandable, and actionable for everyone.

---

## 🌟 Problem Statement

Visually impaired individuals and many citizens face difficulties accessing and understanding:

- Everyday surroundings and objects
- Important documents such as bank letters, rental agreements, and government notices
- Complex legal and financial language
- Deadlines, penalties, and required actions hidden in documents
- Information that is not available in their preferred language

Traditional accessibility tools often provide limited document understanding and lack actionable guidance.

## 💡 Our Solution

VisionSaathi AI combines computer vision, Optical Character Recognition (OCR), generative AI, and multilingual speech technology to provide an accessible, voice-oriented experience.

Users can capture an image, upload a document, or interact through voice to receive understandable information in their preferred language.

## ✨ Key Features

### 👁️ AI Scene Understanding
- Capture images using a camera or upload an image.
- Identify and describe objects and surroundings.
- Generate understandable scene descriptions using AI.
- Support English, Hindi, and Telugu output.

### 📄 Intelligent Document Understanding
- Upload document images or PDFs.
- Extract text using OCR and PDF text extraction.
- Generate simplified explanations of complex documents.
- Identify important information and required actions.
- Extract deadlines, amounts, and document checklists.
- Highlight potential risks such as penalties, hidden charges, and auto-renewal clauses.
- Support source-text verification to improve transparency.

### 🔊 Multilingual Voice Assistance
- Support English, Hindi, and Telugu speech output.
- Convert AI-generated explanations into speech.
- Provide a voice-oriented accessibility experience.

### ⏰ Smart Deadline Reminders
- Identify important deadlines in documents.
- Save extracted deadlines as reminders.
- Support advance reminders.
- View and manage saved reminders.

### ♿ Accessibility-Focused Design
- Simple and user-friendly interface.
- Voice-oriented interaction.
- Designed to support users with visual accessibility needs.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Input: Camera / Image / PDF / Voice]
    --> B[Frontend: HTML, CSS, JavaScript]

    B --> C[FastAPI Backend]

    C --> D[Input Validation & Processing]

    D --> E[OCR: PaddleOCR]
    D --> F[PDF Text Extraction: pypdf]
    D --> G[Scene Description: Gemini]

    E --> H[Extracted Document Text]
    F --> H

    H --> I[Gemini Document Analysis]

    I --> J[Summary & Explanation]
    I --> K[Checklist & Required Actions]
    I --> L[Risk & Deadline Extraction]

    J --> M[Frontend Results]
    K --> M
    L --> M

    M --> N[Sarvam AI Text-to-Speech]

    L --> O[SQLite Reminder System]

    N --> P[Multilingual Voice Output]
    O --> Q[Reminder Dashboard]
```

### Architecture Overview

1. **Frontend:** Collects user inputs and displays accessible results.
2. **FastAPI Backend:** Validates requests and manages the processing workflow.
3. **OCR and PDF Extraction:** Extracts readable text from uploaded documents.
4. **Gemini AI:** Generates simplified explanations and structured document insights.
5. **Sarvam AI:** Converts text into multilingual speech.
6. **SQLite:** Stores reminder information and supports reminder management.

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| API Server | Uvicorn |
| AI Vision & Analysis | Google Gemini API |
| OCR | PaddleOCR |
| PDF Processing | pypdf |
| Speech Generation | Sarvam AI |
| Database | SQLite |
| API Testing | FastAPI Swagger UI |
| Version Control | Git, GitHub |

---

## 🌐 Supported Languages

- English
- Hindi
- Telugu

Language support is provided through AI processing and speech-generation capabilities. Full interface translation and accessibility validation are ongoing improvements.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Git
- Gemini API key
- Sarvam AI API key
- VS Code or another Python IDE

### 1. Clone the Repository

```bash
git clone https://github.com/SravaniAkula20/VisionSaathi-AI.git
```

### 2. Navigate to the Backend

```bash
cd VisionSaathi-AI/backend
```

### 3. Create a Virtual Environment

```bash
python -m venv .venv
```

### 4. Activate the Virtual Environment

**Windows:**

```bash
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

### 5. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 6. Configure Environment Variables

Create a `.env` file in the backend directory.

```env
GEMINI_API_KEY=your_gemini_api_key
SARVAM_API_KEY=your_sarvam_api_key
```

Replace the placeholders with your actual API keys.

**Security:**
- Never commit `.env` files to GitHub.
- Never expose API keys in frontend JavaScript.
- Keep API credentials on the backend.
- Do not use real sensitive personal documents for public demonstrations.

> Ensure the variable names above match the names read by your backend configuration before running the application.

### 7. Start the Backend Server

```bash
python -m uvicorn app.main:app --reload
```

### 8. Open the Application

Local application:

http://127.0.0.1:8000/

Interactive API documentation:

http://127.0.0.1:8000/docs

Health endpoint:

http://127.0.0.1:8000/health

---

## 🧪 Testing

### Manual API Testing

Open the FastAPI Swagger interface:

http://127.0.0.1:8000/docs

Test the following workflows:

1. Health check.
2. Scene description using an image.
3. Document upload and text extraction.
4. AI document analysis.
5. Speech generation.
6. Reminder creation and retrieval.

### Automated Backend Testing

Install the testing dependencies:

```bash
python -m pip install pytest pytest-cov httpx
```

Run the test suite:

```bash
python -m pytest
```

Run tests with coverage:

```bash
python -m pytest --cov=app --cov-report=term-missing
```

Generate an HTML coverage report:

```bash
python -m pytest --cov=app --cov-report=html
```

The HTML coverage report is generated in the `htmlcov` directory.

### Integration Testing

The main integration test should validate the document-processing workflow:

1. Upload a test document.
2. Verify successful text extraction.
3. Verify the AI analysis response.
4. Check that required fields are returned.
5. Verify deadline extraction and reminder creation.

### Accuracy Evaluation

For reliable document accuracy measurement:

- Use a set of manually verified reference documents.
- Compare extracted amounts, dates, deadlines, risks, and required actions with ground-truth values.
- Record correct predictions and incorrect predictions.
- Report the measured accuracy and test dataset size.

A source-text matching score is not equivalent to a ground-truth accuracy benchmark.

> Automated test coverage and accuracy benchmark results should be reported only after running the tests and evaluation on the actual project.

---

## ⚡ One-Command Setup

For a packaged deployment, the project can be configured to start through Docker Compose or a startup script.

Example Docker Compose command:

```bash
docker compose up --build
```

This command requires a valid `docker-compose.yml` file and the necessary Docker configuration to be included in the repository.

---

## 🎯 Project Impact

VisionSaathi AI aims to:

- Improve access to everyday information for visually impaired individuals.
- Make complex documents easier to understand.
- Reduce the risk of missing important deadlines.
- Support multilingual accessibility.
- Promote independence through AI-powered assistance.

---

## 🔮 Future Enhancements

- Real-time voice-based navigation assistance.
- Improved scanned PDF processing.
- Secure document storage and sharing.
- Role-based authentication and authorization.
- Family assistance and accessibility support.
- Improved hallucination detection and source verification.
- Larger ground-truth document evaluation dataset.
- Expanded regional language support.
- Mobile accessibility testing and onboarding.
- Performance optimization and automated test coverage.

---

## 👩‍💻 Project Information

**Project Name:** VisionSaathi AI  
**Category:** Artificial Intelligence | Accessibility | Assistive Technology  
**Event:** HackWithAditya 2026 – Phase 2  
**Repository:** https://github.com/SravaniAkula20/VisionSaathi-AI

## ❤️ Our Vision

*Making information accessible, understandable, and empowering through AI.*

---

**VisionSaathi AI — See, Understand, and Access the World.**

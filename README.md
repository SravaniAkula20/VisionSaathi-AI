\# VisionSaathi AI



\*\*See, Understand, and Access the World\*\*



VisionSaathi AI is an AI-powered accessibility assistant designed to help visually impaired users understand documents and their surroundings through simplified explanations, OCR, and voice-based interaction.



\## Project Overview



VisionSaathi aims to make important information more accessible by converting complex documents and visual inputs into easier-to-understand information.



\## Key Features



\### AI Document Understanding

\- Upload document images and PDFs.

\- Extract readable text using OCR and PDF text extraction.

\- Generate simplified document summaries and explanations.

\- Identify important details, risks, deadlines, and required actions.



\### AI Scene Description

\- Analyze images and provide descriptions of visible surroundings.

\- Help users understand visual information through AI-generated descriptions.



\### Multilingual Voice Output

\- Convert text responses into speech using Sarvam AI.

\- Support voice-oriented interaction for accessibility.



\### Smart Deadline Reminders

\- Identify important deadlines in documents.

\- Save extracted deadlines as reminders.

\- Support advance reminders.

\- View and manage saved reminders.



\### Accessibility-Focused Design

\- Simple and user-friendly interface.

\- Voice-oriented interaction.

\- Designed to support users with visual accessibility needs.



\## System Architecture



```mermaid

flowchart TD

&#x20;   A\[User Input: Camera / Image / PDF / Voice]

&#x20;   --> B\[Frontend: HTML, CSS, JavaScript]



&#x20;   B --> C\[FastAPI Backend]

&#x20;   C --> D\[Input Validation \& Processing]



&#x20;   D --> E\[OCR: PaddleOCR]

&#x20;   D --> F\[PDF Text Extraction: pypdf]

&#x20;   D --> G\[Scene Description: Gemini]



&#x20;   E --> H\[Extracted Document Text]

&#x20;   F --> H

&#x20;   H --> I\[Gemini Document Analysis]



&#x20;   I --> J\[Summary \& Explanation]

&#x20;   I --> K\[Checklist \& Required Actions]

&#x20;   I --> L\[Risk \& Deadline Extraction]



&#x20;   J --> M\[Frontend Results]

&#x20;   K --> M

&#x20;   L --> M



&#x20;   M --> N\[Sarvam AI Text-to-Speech]

&#x20;   L --> O\[SQLite Reminder System]



&#x20;   N --> P\[Multilingual Voice Output]

&#x20;   O --> Q\[Reminder Dashboard]

```



\## Technology Stack



| Component | Technology |

|---|---|

| Frontend | HTML5, CSS3, JavaScript |

| Backend | Python, FastAPI |

| API Server | Uvicorn |

| AI Vision \& Analysis | Google Gemini API |

| OCR | PaddleOCR |

| PDF Processing | pypdf |

| Speech Generation | Sarvam AI |

| Database | SQLite |

| API Testing | FastAPI Swagger UI |

| Version Control | Git, GitHub |



\## Project Structure



```text

VisionSaathi-AI/

├── backend/

│   ├── app/

│   │   └── main.py

│   ├── requirements.txt

│   └── .env (created locally)

├── frontend/

│   ├── index.html

│   ├── style.css

│   └── script.js

├── README.md

└── README\_RUN.txt

```



\## Setup and Installation



\### Prerequisites

\- Python 3.11 or later

\- Git

\- Google Gemini API key

\- Sarvam AI API key



\### 1. Clone the Repository



```bash

git clone https://github.com/SravaniAkula20/VisionSaathi-AI.git

cd VisionSaathi-AI

```



\### 2. Create a Virtual Environment



From the project root:



```powershell

python -m venv backend/venv

```



\### 3. Activate the Virtual Environment



Windows PowerShell:



```powershell

backend/venv/Scripts/Activate.ps1

```



If PowerShell blocks activation, use:



```powershell

backend/venv/Scripts/activate.bat

```



\### 4. Install Dependencies



```powershell

cd backend

python -m pip install -r requirements.txt

```



The requirements file contains:



\- FastAPI

\- Uvicorn

\- python-dotenv

\- python-multipart

\- google-genai



\### 5. Configure Environment Variables



Create a `.env` file inside the `backend` directory:



```env

APP\_NAME=VisionSaathi AI

APP\_VERSION=1.0.0

GEMINI\_API\_KEY=your\_gemini\_api\_key

GEMINI\_MODEL=your\_configured\_gemini\_model

SARVAM\_API\_KEY=your\_sarvam\_api\_key

```



Replace the placeholder values with your actual API keys and configured model.



\*\*Security Note:\*\* Never commit your `.env` file or expose API keys in public repositories.



\### 6. Start the Backend



Run from the `backend` directory with the virtual environment activated:



```powershell

uvicorn app.main:app --reload

```



\### 7. Access the Application



\- Backend API: http://127.0.0.1:8000

\- Swagger API Documentation: http://127.0.0.1:8000/docs

\- Health Check: http://127.0.0.1:8000/health



Open the frontend in your browser according to the project's frontend setup.



\## Testing



The backend API can be explored and tested using FastAPI Swagger UI.



```text

http://127.0.0.1:8000/docs

```



The health endpoint can be accessed at:



```text

http://127.0.0.1:8000/health

```



Additional test coverage and validation results should be documented based on actual test execution.



\## Project Information



\- \*\*Project Name:\*\* VisionSaathi AI

\- \*\*Category:\*\* Artificial Intelligence | Accessibility | Assistive Technology

\- \*\*Event:\*\* HackWithAditya 2026 – Phase 2

\- \*\*Team Code:\*\* HWA26-SSZQ

\- \*\*Repository:\*\* https://github.com/SravaniAkula20/VisionSaathi-AI



\## Our Vision



\*Making information accessible, understandable, and empowering through AI.\*



\*\*VisionSaathi AI — See, Understand, and Access the World.\*\*




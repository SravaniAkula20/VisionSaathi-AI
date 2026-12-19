VISIONSAATHI AI — HACKATHON MVP
Voice-first multilingual visual assistant prototype (English / Hindi / Telugu)

WHAT'S INCLUDED
- Attractive responsive single-page interface with language selector, mic command button, camera preview, capture, image upload, result area, status announcements, and read-aloud control.
- Browser speech recognition when supported; commands containing camera / describe / surroundings (and common Hindi/Telugu words) open the camera.
- Camera status is spoken in the chosen language.
- FastAPI endpoint sends captured/uploaded image to Gemini for description.
- Browser speech synthesis reads the returned description. Browser voice availability varies, especially for Telugu.

IMPORTANT LIMITATIONS
- Gemini API availability/quota/model access is required for photo description. A 503 from Google will still prevent that AI step; camera and UI can be demonstrated separately.
- Browser speech recognition support varies by browser and language. Use Chrome/Edge on localhost; always keep the tap-to-open-camera fallback.
- This is a hackathon demo, not dependable navigation, road-crossing, or obstacle detection. Don't use it while walking/driving. Images can be misinterpreted.
- Don't send private IDs, medical paperwork, or sensitive photos to cloud AI.

WINDOWS SETUP
1) Extract ZIP.
2) Open the `backend` folder in VS Code terminal.
3) Create venv: py -3.11 -m venv venv
4) Activate: .\venv\Scripts\Activate.ps1
   If blocked: Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   then activate again.
5) Install: python -m pip install -r requirements.txt
6) Copy `.env.example` to `.env`; add your API key privately. Never paste it into chat.
7) Run: python -m uvicorn app.main:app --reload
8) Open http://127.0.0.1:8000 in Chrome or Edge and allow camera/microphone.

SMOKE TEST CHECKLIST
- Visit /health and confirm status healthy.
- Open the homepage.
- Select each language and test visible status / speech.
- Tap Open Camera and allow permission.
- Capture a test photo; with working Gemini, confirm a description comes back.
- Test image upload as camera fallback.
- Test mic command; browser recognition may vary by device/language.

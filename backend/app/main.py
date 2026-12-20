
import logging
import time
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.config import settings

from app.services.vision_service import analyze_image
from app.services.speech_service import generate_speech

from app.services.ocr_service import (
    extract_text_from_image,
    extract_text_from_pdf
)

from app.services.document_service import understand_document

from app.services.reminder_service import (
    initialize_reminder_database,
    save_deadline,
    get_all_deadlines,
    get_due_reminders,
    delete_deadline
)


# --------------------------------------------------
# LOGGING
# --------------------------------------------------

logger = logging.getLogger(__name__)


# --------------------------------------------------
# PROJECT PATHS
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[2]
FRONTEND = ROOT / "frontend"

MAX_FILE_SIZE = 10 * 1024 * 1024

SUPPORTED_LANGUAGES = [
    "English",
    "Hindi",
    "Telugu"
]

ALLOWED_DOCUMENT_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp"
]


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=(
        "VisionSaathi AI - Voice-first multilingual "
        "visual accessibility assistant"
    )
)


# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

@app.on_event("startup")
def startup_event():
    initialize_reminder_database()


# --------------------------------------------------
# SERVE FRONTEND
# --------------------------------------------------

app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND)),
    name="static"
)


@app.get("/", include_in_schema=False)
async def homepage():

    index_file = FRONTEND / "index.html"

    if not index_file.exists():
        raise HTTPException(
            status_code=500,
            detail="Frontend index.html file not found."
        )

    return FileResponse(index_file)


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
async def health_check():

    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION
    }


# --------------------------------------------------
# LANGUAGE VALIDATION
# --------------------------------------------------

def validate_language(language: str):

    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language. Use English, Hindi, or Telugu."
        )


# --------------------------------------------------
# IMAGE DESCRIPTION
# --------------------------------------------------

@app.post("/api/describe")
async def describe_image(
    file: UploadFile = File(...),
    language: str = "English"
):

    validate_language(language)

    if (
        not file.content_type
        or not file.content_type.startswith("image/")
    ):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file."
        )

    image = await file.read()

    if not image:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(image) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must be less than or equal to 10 MB."
        )

    try:

        description = await analyze_image(
            image,
            file.content_type,
            language
        )

        return {
            "success": True,
            "language": language,
            "description": description
        }

    except ValueError as exc:

        logger.exception("Image analysis validation failed")

        raise HTTPException(
            status_code=503,
            detail=str(exc)
        )

    except Exception as exc:

        logger.exception("Image analysis failed")

        raise HTTPException(
            status_code=502,
            detail=f"AI image analysis failed: {type(exc).__name__}"
        )


# --------------------------------------------------
# TEXT TO SPEECH
# --------------------------------------------------

class SpeechRequest(BaseModel):
    text: str = Field(min_length=1, max_length=10000)
    language: str


@app.post("/api/speak")
async def speak_text(request: SpeechRequest):

    language_codes = {
        "English": "en-IN",
        "Hindi": "hi-IN",
        "Telugu": "te-IN"
    }

    language_code = language_codes.get(request.language)

    if not language_code:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language."
        )

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty."
        )

    try:

        audio = generate_speech(
            request.text,
            language_code
        )

        return Response(
            content=audio,
            media_type="audio/wav"
        )

    except Exception as exc:

        logger.exception("Speech generation failed")

        raise HTTPException(
            status_code=502,
            detail=f"Speech generation failed: {type(exc).__name__}"
        )


# --------------------------------------------------
# DOCUMENT ANALYSIS
# OCR + GEMINI + AUTOMATIC DEADLINE STORAGE
# --------------------------------------------------

@app.post("/api/document")
async def analyze_document(
    file: UploadFile = File(...),
    language: str = "English"
):

    validate_language(language)

    if file.content_type not in ALLOWED_DOCUMENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF, JPG, PNG, or WEBP document."
        )

    document_bytes = await file.read()

    if not document_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded document is empty."
        )

    if len(document_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Document size must be less than or equal to 10 MB."
        )

    document_name = file.filename or "Uploaded document"

    try:

        # ------------------------------------------
        # START PROCESSING TIMER
        # ------------------------------------------

        start_time = time.perf_counter()

        # ------------------------------------------
        # OCR TEXT EXTRACTION
        # ------------------------------------------

        if file.content_type == "application/pdf":

            document_text = extract_text_from_pdf(
                document_bytes
            )

        else:

            document_text = extract_text_from_image(
                document_bytes
            )

        if not document_text or not document_text.strip():

            raise HTTPException(
                status_code=422,
                detail=(
                    "No readable text found in the document. "
                    "Please upload a clearer image or a text-based PDF."
                )
            )

        logger.info(
            "Document OCR completed for %s. Extracted characters: %d",
            document_name,
            len(document_text)
        )

        # ------------------------------------------
        # GEMINI DOCUMENT UNDERSTANDING
        # ------------------------------------------

        analysis = await understand_document(
            document_text,
            language
        )

        if not isinstance(analysis, dict):

            raise ValueError(
                "Document AI returned an invalid analysis structure."
            )

        # ------------------------------------------
        # AUTOMATIC DEADLINE STORAGE
        # ------------------------------------------

        saved_deadlines = []

        skipped_deadlines = []

        deadlines = analysis.get("deadlines", [])

        for deadline_info in deadlines:

            if not isinstance(deadline_info, dict):
                continue

            deadline_date = deadline_info.get("date")

            action = (
                deadline_info.get("action_required")
                or deadline_info.get("title")
            )

            if not deadline_date:

                skipped_deadlines.append({
                    "title": deadline_info.get("title"),
                    "reason": "No confirmed calendar date."
                })

                continue

            if not action:

                skipped_deadlines.append({
                    "deadline": deadline_date,
                    "reason": "No required action identified."
                })

                continue

            try:

                reminder_id = save_deadline(
                    document_name=document_name,
                    deadline=deadline_date,
                    action=action,
                    reminder_days_before=[3, 1]
                )

                saved_deadlines.append({
                    "reminder_id": reminder_id,
                    "document_name": document_name,
                    "deadline": deadline_date,
                    "action": action,
                    "reminder_days_before": [3, 1]
                })

            except ValueError as exc:

                logger.warning(
                    "Deadline not saved for document %s: %s",
                    document_name,
                    str(exc)
                )

                skipped_deadlines.append({
                    "deadline": deadline_date,
                    "reason": str(exc)
                })

        # ------------------------------------------
        # PROCESSING TIME
        # ------------------------------------------

        processing_time = round(
            time.perf_counter() - start_time,
            2
        )

        # ------------------------------------------
        # RESPONSE
        # ------------------------------------------

        return {
            "success": True,
            "document_name": document_name,
            "language": language,

            # AI document analysis
            "analysis": analysis,

            # Original text extracted by OCR/PDF extraction
            "extracted_text": document_text,

            # Total processing time in seconds
            "processing_time_seconds": processing_time,

            # Reminder results
            "saved_deadlines": saved_deadlines,
            "skipped_deadlines": skipped_deadlines,
            "reminder_count": len(saved_deadlines)
        }

    except HTTPException:
        raise

    except ValueError as exc:

        logger.exception(
            "Document analysis validation failed for %s",
            document_name
        )

        raise HTTPException(
            status_code=503,
            detail=str(exc)
        )

    except Exception as exc:

        logger.exception(
            "Document analysis failed for %s",
            document_name
        )

        raise HTTPException(
            status_code=502,
            detail=f"Document analysis failed: {type(exc).__name__}"
        )


# --------------------------------------------------
# REMINDER REQUEST MODEL
# --------------------------------------------------

class ReminderRequest(BaseModel):
    document_name: str = Field(min_length=1, max_length=255)
    deadline: str
    action: str = Field(min_length=1, max_length=1000)


# --------------------------------------------------
# SAVE REMINDER
# --------------------------------------------------

@app.post("/api/reminders")
async def create_reminder(request: ReminderRequest):

    try:

        reminder_id = save_deadline(
            document_name=request.document_name,
            deadline=request.deadline,
            action=request.action,
            reminder_days_before=[3, 1]
        )

        return {
            "success": True,
            "message": "Deadline saved successfully.",
            "reminder_id": reminder_id,
            "reminder_days_before": [3, 1]
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )


# --------------------------------------------------
# GET ALL REMINDERS
# --------------------------------------------------

@app.get("/api/reminders")
async def list_reminders():

    reminders = get_all_deadlines()

    return {
        "success": True,
        "count": len(reminders),
        "reminders": reminders
    }


# --------------------------------------------------
# GET REMINDERS DUE TODAY
# --------------------------------------------------

@app.get("/api/reminders/due")
async def due_reminders():

    reminders = get_due_reminders()

    return {
        "success": True,
        "count": len(reminders),
        "reminders": reminders
    }


# --------------------------------------------------
# DELETE REMINDER
# --------------------------------------------------

@app.delete("/api/reminders/{reminder_id}")
async def remove_reminder(reminder_id: int):

    deleted = delete_deadline(reminder_id)

    if not deleted:

        raise HTTPException(
            status_code=404,
            detail="Reminder not found."
        )

    return {
        "success": True,
        "message": "Reminder deleted successfully."
    }


import json
import logging
from datetime import date

from google import genai
from app.config import settings

logger = logging.getLogger(__name__)


def verify_evidence(items, document_text):
    """Remove entries whose quoted source text is absent from the document."""

    if not isinstance(items, list):
        return []

    verified = []

    for item in items:
        if not isinstance(item, dict):
            continue

        source = item.get("source_text", "")

        if not isinstance(source, str) or not source.strip():
            continue

        # Exact evidence must exist in the OCR text.
        if source.strip() not in document_text:
            continue

        verified.append(item)

    return verified


def validate_analysis(result, document_text):
    """Validate Gemini's output and filter unsupported findings."""

    if not isinstance(result, dict):
        raise ValueError("AI returned an invalid document analysis.")

    required_fields = [
        "document_type",
        "summary",
        "checklist",
        "important_details",
        "risks",
        "deadlines",
        "required_actions",
        "missing_or_unclear_information"
    ]

    for field in required_fields:
        if field not in result:
            result[field] = []

    result["checklist"] = verify_evidence(
        result["checklist"], document_text
    )

    result["important_details"] = verify_evidence(
        result["important_details"], document_text
    )

    result["risks"] = verify_evidence(
        result["risks"], document_text
    )

    result["deadlines"] = verify_evidence(
        result["deadlines"], document_text
    )

    result["required_actions"] = verify_evidence(
        result["required_actions"], document_text
    )

    # Validate extracted dates.
    valid_deadlines = []

    for item in result["deadlines"]:
        deadline = item.get("date")

        if deadline:
            try:
                date.fromisoformat(deadline)
            except (ValueError, TypeError):
                item["date"] = None

        item["reminder_days_before"] = [3, 1]

        valid_deadlines.append(item)

    result["deadlines"] = valid_deadlines

    return result


async def understand_document(
    document_text: str,
    language: str
) -> dict:

    if not settings.GEMINI_API_KEY:
        raise ValueError("Gemini API key is missing.")

    if not document_text.strip():
        raise ValueError("No readable text found in the document.")

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    prompt = f"""
You are VisionSaathi AI, a document understanding assistant.

Analyze ONLY the actual document text below.

Explain it in simple {language}.
Be specific to this document. Do not use generic assumptions.

Return ONLY valid JSON:

{{
    "document_type": "Document type",
    "summary": "Simple explanation",
    "checklist": [
        {{
            "task": "Required task",
            "category": "Payment / Submission / Deadline / Other",
            "details": "Simple explanation",
            "source_text": "Exact source sentence"
        }}
    ],
    "important_details": [
        {{
            "item": "Amount, deadline, fee, or required paper",
            "value": "Extracted value",
            "source_text": "Exact source sentence"
        }}
    ],
    "risks": [
        {{
            "risk": "Risk",
            "severity": "Low / Medium / High",
            "explanation": "Simple explanation",
            "source_text": "Exact source sentence"
        }}
    ],
    "deadlines": [
        {{
            "title": "Deadline",
            "date": "YYYY-MM-DD or null",
            "date_text": "Original wording",
            "action_required": "Action",
            "source_text": "Exact source sentence",
            "reminder_days_before": [3, 1]
        }}
    ],
    "required_actions": [
        {{
            "action": "Required action",
            "source_text": "Exact source sentence"
        }}
    ],
    "missing_or_unclear_information": [
        {{
            "item": "Missing information",
            "explanation": "What needs clarification"
        }}
    ]
}}

STRICT RULES:
- Use only the supplied document.
- Do not invent dates, amounts, penalties, or conditions.
- Preserve source_text exactly as it appears in the document.
- Every checklist item, important detail, risk, deadline,
  and required action must have exact supporting source text.
- If evidence is absent, omit the finding.
- Do not assume a penalty exists unless the document says so.
- Identify actual payment, submission, renewal, cancellation,
  deposit, lock-in, penalty, and extra-charge clauses.
- Do not provide legal advice.
- Do not guess a year for an incomplete date.
- Use null for an uncertain calendar date.
- Return empty arrays when information is absent.
- Return JSON only.

DOCUMENT TEXT:
{document_text[:15000]}
"""

    try:
        response = await client.aio.interactions.create(
            model="gemini-3.5-flash-lite",
            input=prompt,
            store=False
        )

        response_text = response.output_text.strip()

        if response_text.startswith("```"):
            response_text = response_text.split("\n", 1)[1]
            response_text = response_text.rsplit("```", 1)[0].strip()

        result = json.loads(response_text)

        return validate_analysis(result, document_text)

    except Exception as exc:
        logger.exception("Document understanding failed")

        raise ValueError(
            f"Document AI processing failed: {type(exc).__name__}"
        ) from exc

    finally:
        await client.aio.aclose()

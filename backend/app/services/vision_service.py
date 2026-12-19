
from google import genai
from app.config import settings
import logging

logger = logging.getLogger(__name__)


async def analyze_image(
    image_bytes: bytes,
    mime_type: str,
    language: str
) -> str:

    if not settings.GEMINI_API_KEY:
        raise ValueError("Gemini API key is missing in backend/.env")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    language_instructions = {
        "English": """
Respond entirely in English.
Use simple, natural English suitable for listening.
""",

        "Telugu": """
మీ సమాధానాన్ని పూర్తిగా తెలుగులో ఇవ్వండి.
సహజమైన, సరళమైన తెలుగు భాషను ఉపయోగించండి.
ఆంగ్ల పదాలను అవసరం లేకుండా ఉపయోగించవద్దు.
తెలుగు లిపిలోనే సమాధానం ఇవ్వండి.
""",

        "Hindi": """
अपना पूरा उत्तर हिंदी में दें।
सरल और स्वाभाविक हिंदी भाषा का उपयोग करें।
उत्तर देवनागरी लिपि में लिखें।
अनावश्यक अंग्रेज़ी शब्दों का उपयोग न करें।
"""
    }

    selected_language = language_instructions.get(
        language,
        language_instructions["English"]
    )

    prompt = f"""
You are VisionSaathi AI, an accessibility assistant
for blind and low-vision users.

STRICT LANGUAGE REQUIREMENT:
{selected_language}

The requested language is {language}.
The entire final description MUST be in {language}.
Never default to English.

Describe this photo for a blind or low-vision user.

Explain:
- Overall scene
- Important objects
- People and surroundings
- Signs and visible text, if legible
- Relevant visual details

Use simple, clear and helpful language.
Do not invent details.
Mention uncertainty when needed.

If a road is shown, describe visible conditions only.
Never claim it is safe to cross or navigate.

Keep the description concise and suitable for listening.
"""

    try:
        interaction = await client.aio.interactions.create(
            model="gemini-3.5-flash-lite",
            input=[
                {
                    "type": "user_input",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt
                        },
                        {
                            "type": "image",
                            "mime_type": mime_type,
                            "data": image_bytes
                        }
                    ]
                }
            ],
            store=False
        )

        description = interaction.output_text

        if not description:
            raise ValueError("Gemini returned an empty response.")

        return description.strip()

    except Exception as exc:
        logger.exception("Gemini image analysis failed")
        raise ValueError(f"Gemini error: {exc}") from exc

    finally:
        await client.aio.aclose()


import os
import base64
from sarvamai import SarvamAI


client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)


def generate_speech(text: str, language: str) -> bytes:
    response = client.text_to_speech.convert(
        text=text[:2500],
        language_code=language,
        model="bulbul:v3",
        speaker="shreya",
    )

    audio_bytes = base64.b64decode(response.audios[0])

    return audio_bytes


import io
import numpy as np
from PIL import Image
from paddleocr import PaddleOCR
from pypdf import PdfReader

ocr_engine = PaddleOCR(
    use_textline_orientation=True,
    lang="en",
    enable_mkldnn=False
)


def extract_text_from_image(image_bytes: bytes) -> str:
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image_array = np.array(image)

    result = ocr_engine.predict(image_array)

    extracted_lines = []

    for page_result in result:
        texts = page_result.get("rec_texts", [])

        for text in texts:
            if text.strip():
                extracted_lines.append(text.strip())

    return "\n".join(extracted_lines)


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(pdf_bytes))

    extracted_text = []

    for page in reader.pages:
        page_text = page.extract_text() or ""

        if page_text.strip():
            extracted_text.append(page_text.strip())

    return "\n\n".join(extracted_text)

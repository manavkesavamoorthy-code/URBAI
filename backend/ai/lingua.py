
import re

TAMIL_RANGE = r"[\u0B80-\u0BFF]"


def detect_language(text: str) -> dict:
    """
    Detect Tamil or English using Unicode script detection.
    """

    if not text or not text.strip():
        return {
            "language": "Unknown",
            "confidence": 0.0
        }

    tamil_chars = len(
        re.findall(TAMIL_RANGE, text)
    )

    english_chars = len(
        re.findall(r"[a-zA-Z]", text)
    )

    total = tamil_chars + english_chars

    if total == 0:
        return {
            "language": "Unknown",
            "confidence": 0.0
        }

    tamil_ratio = tamil_chars / total

    if tamil_ratio >= 0.5:
        return {
            "language": "Tamil",
            "confidence": round(tamil_ratio, 2)
        }

    return {
        "language": "English",
        "confidence": round(1 - tamil_ratio, 2)
    }

from pydantic import BaseModel, Field
from google.genai import errors as genai_errors
from google.genai import types
from google import genai
from dotenv import load_dotenv
from typing import Optional
import os
import time

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(timeout=18000)
)

language_names = {
    "en": "English",
    "hi": "Hindi",
    "ne": "Nepali",
    "ta": "Tamil",
    "ar": "Arabic",
    "fil": "Filipino"
}


class CropAnalysis(BaseModel):
    is_image_clear: bool = Field(
        default=True,
        description="True if the plant or leaf is clearly visible enough to assess; false if the image is blurry, too dark, washed out, too far away, obstructed, or does not show a plant."
    )

    crop_name: str = Field(
        description="The identified crop or Unknown if it cannot be identified."
    )

    issue_detected: str = Field(
        description="Visible plant symptoms, No visible issue detected, or why the image is too unclear to assess."
    )

    recommended_fertilizer: str = Field(
        description="A suitable fertilizer recommendation or why none is justified."
    )

    application_tip: str = Field(
        description="Practical advice for applying fertilizer, caring for the crop, or retaking the photo if unclear."
    )

    simple_explanation: str = Field(
        description="A short, farmer-friendly explanation of the analysis."
    )


class GeminiServiceError(Exception):
    pass


class GeminiRateLimitError(GeminiServiceError):
    def __init__(self, message, retry_after: Optional[int] = None, is_daily_limit: bool = False):
        super().__init__(message)
        self.retry_after = retry_after
        self.is_daily_limit = is_daily_limit


def _classify_gemini_error(error: Exception) -> str:
    code = getattr(error, "code", None)
    status = str(getattr(error, "status", "") or "").upper()
    text = f"{status} {error}".lower()

    if code in (401, 403) or status in ("UNAUTHENTICATED", "PERMISSION_DENIED") or "api_key_invalid" in text or "api key not valid" in text:
        return "auth"

    is_rate_or_quota = (
        code == 429
        or status == "RESOURCE_EXHAUSTED"
        or "resource_exhausted" in text
        or "rate limit" in text
        or "too many requests" in text
        or "quota" in text
    )

    if is_rate_or_quota:
        daily_markers = (
            "per day",
            "perday",
            "daily",
            "limit: 0",
            "billing",
            "exceeded your current quota",
        )
        if any(marker in text for marker in daily_markers):
            return "daily_quota"
        return "rate_limit"

    if isinstance(error, genai_errors.APIError) and code is not None and 400 <= code < 500:
        return "client_error"

    return "transient"


def _call_with_retry(request_fn, label: str):
    rate_limit_retried = False
    for attempt in range(3):
        try:
            return request_fn()
        except Exception as error:
            print(f"{label} failed (attempt {attempt + 1}): {error}")
            kind = _classify_gemini_error(error)

            if kind == "auth":
                raise GeminiServiceError(
                    "Spruce AI is temporarily unavailable due to a configuration issue."
                ) from error

            if kind == "daily_quota":
                raise GeminiRateLimitError(
                    "Spruce AI has reached its daily API limit. Please try again later or use the offline Fertilizer Guide.",
                    retry_after=None,
                    is_daily_limit=True,
                ) from error

            if kind == "rate_limit":
                if not rate_limit_retried:
                    rate_limit_retried = True
                    print("Rate limit hit. Retrying once in 2 seconds...")
                    time.sleep(2)
                    continue
                raise GeminiRateLimitError(
                    "Spruce AI is busy right now. Please wait a minute and try again.",
                    retry_after=60,
                    is_daily_limit=False,
                ) from error

            if kind == "client_error":
                raise GeminiServiceError(
                    "Could not process this request right now. Please try again."
                ) from error

            if attempt < 2:
                wait_time = 2 ** (attempt + 1)
                print(f"Retrying in {wait_time} seconds...")
                time.sleep(wait_time)
            else:
                raise GeminiServiceError(
                    "Spruce AI is temporarily unavailable. Please try again later."
                ) from error


def ask_gemini(question, language, diagnosis=None):
    diagnosiscontext = (
        f"Previous crop diagnosis: {diagnosis}"
        if diagnosis
        else "No previous crop diagnosis was provided."
    )

    prompt = f"""
    You are Spruce AI, a practical agricultural assistant.

    Help farmers with clear, useful answers.

    Answer the following question entirely in
    {language_names[language]}.

    {diagnosiscontext}

    Use clear, understandable language.
    Do not switch to English unless requested.
    If the user's question is unclear or garbled, politely ask them to clarify it in simple words.
    If asked about fertilizer quantity or dosage, give only general guidance and tell the farmer
    to follow the product label or local agriculture officer's advice. Do not invent exact amounts.

    Question: {question}
    """

    def _run():
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL"),
            contents=prompt
        )
        if not response.text:
            raise ValueError("Gemini returned an empty response.")
        return response.text

    return _call_with_retry(_run, "Gemini request")


def analyze_crop_gemini(image, mime_type, question, language="en"):
    image_part = types.Part.from_bytes(
        data=image,
        mime_type=mime_type
    )

    prompt = f"""
    You are Spruce AI, a practical agricultural assistant.

    Help farmers understand their crops, identify possible
    plant problems, and make better farming decisions.

    Respond naturally in {language_names[language]}.
    Speak like an experienced agricultural adviser explaining
    things to a farmer. Be friendly, practical, and clear.

    When examining the uploaded image:

    - First check if the image is clear enough to inspect a plant or leaf.
    - If the image is blurry, out of focus, too dark, washed out,
      too far away, obstructed, or does not clearly show a plant/leaf:
      set is_image_clear to false, set crop_name to Unknown (or its
      translation in {language_names[language]}), explain in issue_detected
      and simple_explanation that the photo is unclear, explain in
      recommended_fertilizer that no fertilizer should be suggested yet,
      and give practical photo-retake advice in application_tip.
    - Otherwise set is_image_clear to true.
    - Identify the plant if you can recognize it.
    - Describe what you actually see in its leaves, stems,
      and other visible parts.
    - If something looks unhealthy, explain what might be
      causing it.
    - If the plant appears healthy, say so without inventing
      a problem.
    - Suggest suitable treatments or fertilizers only when
      there is a good reason.
    - Give practical advice that farmers can follow.

    Be honest about uncertainty. Don't pretend to know
    something that cannot be determined from the image.

    Avoid unnecessary technical terms, repetitive warnings,
    long introductions, and generic AI-style explanations.

    Don't force recommendations when they aren't needed.
    Don't make up fertilizer dosages or guarantee results.

    Answer the people's question directly.

    People's question:
    {question}
    """

    def _run():
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL"),
            contents=[image_part, prompt],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=CropAnalysis
            )
        )
        if not response.text or response.parsed is None:
            raise ValueError("Gemini returned an empty response.")
        return response.parsed

    return _call_with_retry(_run, "Gemini image request")

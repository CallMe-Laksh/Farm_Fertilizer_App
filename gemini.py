from pydantic import BaseModel, Field
from google.genai import types
from google import genai
from dotenv import load_dotenv
import os
import time

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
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
    crop_name: str = Field(
        description="The identified crop or Unknown if it cannot be identified."
    )

    issue_detected: str = Field(
        description="Visible plant symptoms or No visible issue detected."
    )

    recommended_fertilizer: str = Field(
        description="A suitable fertilizer recommendation or why none is justified."
    )

    application_tip: str = Field(
        description="Practical advice for applying fertilizer or caring for the crop."
    )

    simple_explanation: str = Field(
        description="A short, farmer-friendly explanation of the analysis."
    )

class GeminiServiceError(Exception):
    pass



def ask_gemini(question, language, diagnosis=None):
    for attempt in range(3):
        try:
            diagnosiscontext = (
                f"Previous crop diagnosis: {diagnosis}"
                if diagnosis
                else "No previous crop diagnosis was provided."
            )

            prompt = f"""
            You are FARMER AI, created by ryze, valt, rabin, and themamba.

            Act as an agricultural intelligence assistant.

            Answer the following question entirely in
            {language_names[language]}.

            {diagnosiscontext}

            Use clear, understandable language.
            Do not switch to English unless requested.

            Question: {question}
            """

            response = client.models.generate_content(
                model=os.getenv("GEMINI_MODEL"),
                contents=prompt
            )

            if not response.text:
                raise ValueError("Gemini returned an empty response.")

            return response.text

        except Exception as error:
            print(f"Gemini request failed: {error}")

            if attempt < 2:
                wait_time = 2 ** (attempt + 1)
                print(f"Retrying in {wait_time} seconds...")
                time.sleep(wait_time)
            else:
                raise GeminiServiceError(
                    "FARMER AI is temporarily unavailable. Please try again later."
                ) from error


def analyze_crop_gemini(image, mime_type, question, language="en"):
    for attempt in range(3):
        try:
            image_part = types.Part.from_bytes(
                data=image,
                mime_type=mime_type
            )

            
            prompt = f"""

            You are FARMER AI, an agricultural assistant created by
            ryze, valt, rabin, and themamba.

            Help farmers understand their crops, identify possible
            plant problems, and make better farming decisions.

            Respond naturally in {language_names[language]}.
            Speak like an experienced agricultural adviser explaining
            things to a farmer. Be friendly, practical, and clear.

            When examining the uploaded image:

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
            - If the image is unclear or insufficient, explain what
              additional information or photographs would help.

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

            response = client.models.generate_content(
                model=os.getenv("GEMINI_MODEL"),
                contents=[image_part, prompt],
                config=types.GenerateContentConfig(
                    response_mime_type = "application/json",
                    response_schema=CropAnalysis
                )
            )

            if not response.text or response.parsed is None:
                raise ValueError("Gemini returned an empty response.")

            return response.parsed

        except Exception as error:
            print(f"Gemini image request failed: {error}")

            if attempt < 2:
                wait_time = 2 ** (attempt + 1)
                print(f"Retrying in {wait_time} seconds...")
                time.sleep(wait_time)
            else:
                raise GeminiServiceError(
                    "FARMER AI is unavailable.Please try again later."
                ) from error



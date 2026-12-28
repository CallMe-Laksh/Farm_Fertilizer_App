from fastapi import FastAPI
from fastapi import File,UploadFile
from fastapi import Form
from typing import Any, Optional, Literal
from pydantic import BaseModel, field_validator
from fastapi.middleware.cors import CORSMiddleware
from fastapi import HTTPException
from PIL import Image
from io import BytesIO
from gemini import ask_gemini, analyze_crop_gemini, GeminiServiceError


app = FastAPI(
    title="Farm AI",
    description="AI powered plant analysis that will help farmers,will help you,and all of us."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://lustrous-unicorn-dffa67.netlify.app",
        "https://spruceai.xyz",
        "https://www.spruceai.xyz"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "status": "online",
        "message": "FARMER AI API is running"
    }

class Question(BaseModel):
    question: str
    language: Literal['en','hi','ne','ta','ar','fil']
    diagnosis: Optional[dict[str, Any]] = None

    @field_validator('question')
    @classmethod
    def validate_question(cls,value):
        if not value.strip():
            raise ValueError('Error 0001 Questions cannot Be empty')

        return value.strip()

@app.post("/ask-helper")
def ask_helper(data: Question):
    try:
        answer = ask_gemini(
            data.question,
            data.language,
            data.diagnosis
        )

    except GeminiServiceError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )

    return {
        "language": data.language,
        "answer": answer
    }

MAX_IMAGE_SIZE = 5 * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}

ALLOWED_FORMATS = {
    "JPEG",
    "PNG",
    "WEBP"
}

@app.post("/analyze-crop")
async def analyze_crop(
    image: UploadFile = File(...),
    language: Literal['en','hi','ne','ta','ar','fil'] = Form(...)
):
    if image.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Unsupported image format."
        )

    image_bytes = await image.read(MAX_IMAGE_SIZE + 1)

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds 5 MB."
        )
    
    try:
        with Image.open(BytesIO(image_bytes)) as img:
            if img.format not in ALLOWED_FORMATS:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid image format."
                )

            img.verify()

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid image."
        )
    try:
        answer = analyze_crop_gemini(
            image_bytes,
            image.content_type,
            question="Identify the crop and analyze its visible symptoms.",
            language=language
        )

    except GeminiServiceError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )
        
        
    return{
        'language': language,
        **answer.model_dump()
    }

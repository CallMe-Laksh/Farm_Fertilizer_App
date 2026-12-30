from collections import defaultdict, deque
from io import BytesIO
from threading import Lock
import time
from typing import Any, Literal, Optional

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image, ImageFilter, ImageOps, ImageStat
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool

from gemini import (
    GeminiRateLimitError,
    GeminiServiceError,
    analyze_crop_gemini,
    ask_gemini,
)


app = FastAPI(
    title="Spruce AI",
    description="Crop leaf checks and practical fertilizer guidance for farmers."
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

MAX_IMAGE_SIZE = 5 * 1024 * 1024
MIN_IMAGE_DIMENSION = 200
MIN_CONTRAST_STDDEV = 8.0
MIN_BRIGHTNESS = 25.0
MAX_BRIGHTNESS = 240.0
MIN_SHARPNESS_VARIANCE = 4.0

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

FORMAT_TO_MIME = {
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}

MAX_IMAGE_PIXELS = 60_000_000

RATE_LIMIT_WINDOW_SECONDS = 60
RATE_LIMIT_MAX_REQUESTS = 20
_request_log: dict[str, deque[float]] = defaultdict(deque)
_request_log_lock = Lock()


def _get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        candidates = [part.strip() for part in forwarded.split(",") if part.strip()]
        if candidates:
            return candidates[-1][:64]
    if request.client and request.client.host:
        return request.client.host[:64]
    return "unknown"


def _error_response(status_code: int, error_code: str, detail: str, retry_after: Optional[int] = None) -> JSONResponse:
    body: dict[str, Any] = {
        "error_code": error_code,
        "detail": detail,
    }
    headers: dict[str, str] = {}
    if retry_after is not None:
        body["retry_after"] = retry_after
        headers["Retry-After"] = str(retry_after)
    return JSONResponse(status_code=status_code, content=body, headers=headers)


def _check_rate_limit(request: Request) -> Optional[JSONResponse]:
    now = time.monotonic()
    client_ip = _get_client_ip(request)

    with _request_log_lock:
        timestamps = _request_log[client_ip]

        while timestamps and now - timestamps[0] >= RATE_LIMIT_WINDOW_SECONDS:
            timestamps.popleft()

        if len(timestamps) >= RATE_LIMIT_MAX_REQUESTS:
            retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - timestamps[0])) + 1)
            return _error_response(
                status_code=429,
                error_code="rate_limited",
                detail="Too many requests. Please wait a moment and try again.",
                retry_after=retry_after,
            )

        timestamps.append(now)

        if len(_request_log) > 2000:
            stale_ips = [ip for ip, q in _request_log.items() if not q or now - q[-1] >= RATE_LIMIT_WINDOW_SECONDS]
            for ip in stale_ips:
                del _request_log[ip]
            while len(_request_log) > 2000:
                _request_log.pop(next(iter(_request_log)))

    return None


def check_image_quality(image_bytes: bytes) -> Optional[tuple[str, str]]:
    with Image.open(BytesIO(image_bytes)) as img:
        img = ImageOps.exif_transpose(img)
        width, height = img.size

        if width < MIN_IMAGE_DIMENSION or height < MIN_IMAGE_DIMENSION:
            return (
                "image_too_small",
                "Image resolution is too low. Please move closer and take a sharper photo."
            )

        gray = img.convert("L")
        gray.thumbnail((320, 320))

        stat = ImageStat.Stat(gray)
        mean_brightness = stat.mean[0]
        stddev_contrast = stat.stddev[0]

        if stddev_contrast < MIN_CONTRAST_STDDEV:
            return (
                "image_blank",
                "Image looks blank or too plain. Please photograph a single leaf clearly."
            )

        if mean_brightness < MIN_BRIGHTNESS:
            return (
                "image_too_dark",
                "Photo is too dark to check. Please retake it in bright daylight."
            )

        if mean_brightness > MAX_BRIGHTNESS:
            return (
                "image_too_bright",
                "Photo is overexposed or washed out. Avoid direct glare and retake it."
            )

        laplacian = gray.filter(
            ImageFilter.Kernel(
                (3, 3),
                [0, 1, 0, 1, -4, 1, 0, 1, 0],
                scale=1,
                offset=128
            )
        )
        lw, lh = laplacian.size
        if lw > 8 and lh > 8:
            laplacian = laplacian.crop((2, 2, lw - 2, lh - 2))

        sharpness = ImageStat.Stat(laplacian).var[0]
        if sharpness < MIN_SHARPNESS_VARIANCE:
            return (
                "image_blurry",
                "Photo looks blurry. Hold the phone steady close to one leaf and retake it."
            )

    return None


@app.get("/")
def home():
    return {
        "status": "online",
        "message": "Spruce AI API is running"
    }


class DiagnosisContext(BaseModel):
    language: Optional[Literal['en', 'hi', 'ne', 'ta', 'ar', 'fil']] = None
    crop_name: Optional[str] = Field(default="", max_length=4000)
    issue_detected: Optional[str] = Field(default="", max_length=4000)
    recommended_fertilizer: Optional[str] = Field(default="", max_length=4000)
    application_tip: Optional[str] = Field(default="", max_length=4000)
    simple_explanation: Optional[str] = Field(default="", max_length=4000)


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    language: Literal['en', 'hi', 'ne', 'ta', 'ar', 'fil']
    diagnosis: Optional[DiagnosisContext] = None

    @field_validator('question')
    @classmethod
    def validate_question(cls, value):
        if not value.strip():
            raise ValueError('Error 0001 Questions cannot Be empty')

        return value.strip()


@app.post("/ask-helper")
def ask_helper(data: Question, request: Request):
    limited = _check_rate_limit(request)
    if limited is not None:
        return limited

    diagnosis_context = data.diagnosis.model_dump(exclude_none=True) if data.diagnosis else None

    try:
        answer = ask_gemini(
            data.question,
            data.language,
            diagnosis_context
        )

    except GeminiRateLimitError as error:
        code = "quota_exceeded" if error.is_daily_limit else "rate_limited"
        return _error_response(
            status_code=429,
            error_code=code,
            detail=str(error),
            retry_after=error.retry_after,
        )

    except GeminiServiceError as error:
        return _error_response(
            status_code=502,
            error_code="service_unavailable",
            detail=str(error),
        )

    return {
        "language": data.language,
        "answer": answer
    }


@app.post("/analyze-crop")
async def analyze_crop(
    request: Request,
    image: UploadFile = File(...),
    language: Literal['en', 'hi', 'ne', 'ta', 'ar', 'fil'] = Form(...)
):
    limited = _check_rate_limit(request)
    if limited is not None:
        return limited

    if image.content_type not in ALLOWED_IMAGE_TYPES:
        return _error_response(
            status_code=415,
            error_code="unsupported_format",
            detail="Unsupported image format."
        )

    image_bytes = await image.read(MAX_IMAGE_SIZE + 1)

    if not image_bytes:
        return _error_response(
            status_code=400,
            error_code="empty_image",
            detail="Uploaded image is empty."
        )

    if len(image_bytes) > MAX_IMAGE_SIZE:
        return _error_response(
            status_code=413,
            error_code="image_too_large",
            detail="Image exceeds 5 MB."
        )

    try:
        with Image.open(BytesIO(image_bytes)) as img:
            if img.format not in ALLOWED_FORMATS:
                return _error_response(
                    status_code=400,
                    error_code="invalid_image",
                    detail="Invalid image format."
                )

            width, height = img.size
            if width <= 0 or height <= 0 or width * height > MAX_IMAGE_PIXELS:
                return _error_response(
                    status_code=400,
                    error_code="invalid_image",
                    detail="Image dimensions are too large."
                )

            actual_mime = FORMAT_TO_MIME[img.format]
            img.verify()

    except HTTPException:
        raise

    except Exception:
        return _error_response(
            status_code=400,
            error_code="invalid_image",
            detail="Invalid image."
        )

    try:
        quality_issue = check_image_quality(image_bytes)
    except Exception:
        return _error_response(
            status_code=400,
            error_code="invalid_image",
            detail="Invalid image."
        )

    if quality_issue is not None:
        error_code, detail = quality_issue
        return _error_response(
            status_code=422,
            error_code=error_code,
            detail=detail,
        )

    try:
        answer = await run_in_threadpool(
            analyze_crop_gemini,
            image_bytes,
            actual_mime,
            question="Identify the crop and analyze its visible symptoms.",
            language=language
        )

    except GeminiRateLimitError as error:
        code = "quota_exceeded" if error.is_daily_limit else "rate_limited"
        return _error_response(
            status_code=429,
            error_code=code,
            detail=str(error),
            retry_after=error.retry_after,
        )

    except GeminiServiceError as error:
        return _error_response(
            status_code=502,
            error_code="service_unavailable",
            detail=str(error),
        )

    return {
        'language': language,
        **answer.model_dump()
    }

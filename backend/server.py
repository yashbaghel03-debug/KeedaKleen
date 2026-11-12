from dotenv import load_dotenv

load_dotenv()

import asyncio
import ipaddress
import logging
import os
import re
import secrets
import uuid
from contextlib import suppress
from datetime import datetime, timedelta, timezone
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from typing import List, Optional
from urllib.parse import urlparse

import bcrypt
import httpx
import jwt
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query, Request, Response
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"

# Emergent managed email proxy. CONSTANT — never read from os.environ.
EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ.get("EMERGENT_EMAIL_KEY", "")
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "KeedaKleen")
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")
OWNER_EMAIL = os.environ.get("OWNER_EMAIL", "")

INDEXES: dict[str, list[IndexModel]] = {
    "enquiries": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
        IndexModel([("preferred_date", ASCENDING)], name="preferred_date"),
    ],
    "users": [
        IndexModel([("email", ASCENDING)], name="email", unique=True),
    ],
    "login_attempts": [
        IndexModel([("identifier", ASCENDING)], name="identifier"),
    ],
    "password_reset_tokens": [
        IndexModel([("expires_at", ASCENDING)], name="expires_at", expireAfterSeconds=0),
    ],
    "reviews": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------------- Password hashing ----------------

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


# ---------------- JWT ----------------

def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=True, samesite="none", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=True, samesite="none", max_age=604800, path="/")


# ---------------- Auth helpers ----------------

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def check_lockout(identifier: str) -> None:
    record = await db.login_attempts.find_one({"identifier": identifier})
    if record and record.get("count", 0) >= 5:
        locked_until = record.get("locked_until")
        if locked_until and datetime.fromisoformat(locked_until) > datetime.now(timezone.utc):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again in 15 minutes.")


async def record_failed_attempt(identifier: str) -> None:
    await db.login_attempts.update_one(
        {"identifier": identifier},
        {"$inc": {"count": 1}, "$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}},
        upsert=True,
    )


# ---------------- Models ----------------

class LoginInput(BaseModel):
    email: str
    password: str


class EnquiryCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=8, max_length=20)
    address: str = Field(min_length=5, max_length=300)
    treatment_type: str = Field(min_length=2, max_length=80)
    preferred_date: str = Field(min_length=8, max_length=20)
    preferred_slot: str = Field(min_length=2, max_length=40)


class Enquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    address: str
    treatment_type: str
    preferred_date: str
    preferred_slot: str
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class EnquiryStatusUpdate(BaseModel):
    status: str = Field(pattern="^(new|confirmed|done|cancelled)$")


class RescheduleRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    new_date: str = Field(min_length=8, max_length=20)
    new_slot: str = Field(min_length=2, max_length=40)


class ReviewCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(min_length=2, max_length=60)
    location: str = Field(min_length=2, max_length=60)
    rating: int = Field(ge=1, le=5)
    text: str = Field(min_length=10, max_length=400)
    service: str = Field(min_length=2, max_length=80)


class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    location: str
    rating: int
    text: str
    service: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------------- Email guardrail gate (G2/G3) ----------------

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan()
    scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} != real link host {real!r} (G3)")


async def send_email(*, to: str, subject: str, html: str, reply_to: Optional[str] = None) -> Optional[str]:
    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if reply_to or EMAIL_REPLY_TO:
        payload["contact_email"] = reply_to or EMAIL_REPLY_TO
    try:
        async with httpx.AsyncClient(timeout=30) as http_client:
            resp = await http_client.post(
                f"{EMAIL_BASE_URL}/api/v1/email/send",
                headers={"X-Email-Key": EMAIL_KEY},
                json=payload,
            )
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        try:
            code = e.response.json().get("code", "")
        except ValueError:
            code = ""
        if code in ("insufficient_credits", "integration_disabled", "daily_limit_reached"):
            logging.getLogger(__name__).warning("Email paused: %s (%s)", code, e.response.status_code)
        else:
            logging.getLogger(__name__).error("Email send failed: %s %s", e.response.status_code, e.response.text)
        return None
    except Exception as e:
        logging.getLogger(__name__).error("Email send error: %s", str(e))
        return None


async def notify_owner_of_reschedule(enquiry: Enquiry, new_date: str, new_slot: str) -> None:
    if not OWNER_EMAIL or not EMAIL_KEY:
        return
    subject = f"Reschedule request - {enquiry.name}"
    row = lambda label, value: (
        f'<tr><td style="padding:6px 12px 6px 0;color:#615243;font-size:13px;vertical-align:top">{label}</td>'
        f'<td style="padding:6px 0;font-size:13px;color:#2b241d;font-weight:600">{escape(value)}</td></tr>'
    )
    html = (
        '<table role="presentation" width="100%" style="background:#fcfaf6;padding:24px">'
        '<tr><td style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">'
        '<p style="font-size:18px;color:#2b241d;margin:0 0 12px"><strong>Reschedule request</strong></p>'
        '<table role="presentation">'
        + row("Customer", enquiry.name)
        + row("Mobile", enquiry.phone)
        + row("Address", enquiry.address)
        + row("Treatment", enquiry.treatment_type)
        + row("Requested new date", new_date)
        + row("Requested new slot", new_slot)
        + '</table>'
        '<p style="font-size:13px;color:#615243;margin-top:16px">Call the customer to confirm the new time.</p>'
        f'<p style="font-size:12px;color:#a89988;margin-top:20px">Sent by {escape(EMAIL_FROM_NAME)}. We never ask for your password or card details by email.</p>'
        '</td></tr></table>'
    )
    await send_email(to=OWNER_EMAIL, subject=subject, html=html)


async def notify_owner_of_cancellation(enquiry: Enquiry) -> None:
    if not OWNER_EMAIL or not EMAIL_KEY:
        return
    subject = f"Booking cancelled - {enquiry.name}"
    row = lambda label, value: (
        f'<tr><td style="padding:6px 12px 6px 0;color:#615243;font-size:13px;vertical-align:top">{label}</td>'
        f'<td style="padding:6px 0;font-size:13px;color:#2b241d;font-weight:600">{escape(value)}</td></tr>'
    )
    html = (
        '<table role="presentation" width="100%" style="background:#fcfaf6;padding:24px">'
        '<tr><td style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">'
        '<p style="font-size:18px;color:#2b241d;margin:0 0 12px"><strong>Booking cancelled by customer</strong></p>'
        '<table role="presentation">'
        + row("Customer", enquiry.name)
        + row("Mobile", enquiry.phone)
        + row("Address", enquiry.address)
        + row("Treatment", enquiry.treatment_type)
        + row("Was scheduled", f"{enquiry.preferred_date} ({enquiry.preferred_slot})")
        + '</table>'
        '<p style="font-size:13px;color:#615243;margin-top:16px">No action needed unless the customer re-books.</p>'
        f'<p style="font-size:12px;color:#a89988;margin-top:20px">Sent by {escape(EMAIL_FROM_NAME)}. We never ask for your password or card details by email.</p>'
        '</td></tr></table>'
    )
    await send_email(to=OWNER_EMAIL, subject=subject, html=html)


async def notify_owner_of_enquiry(enquiry: Enquiry) -> None:
    if not OWNER_EMAIL or not EMAIL_KEY:
        logging.getLogger(__name__).warning("Owner notification skipped: OWNER_EMAIL or EMERGENT_EMAIL_KEY not set")
        return
    e = enquiry
    subject = f"New enquiry registered - {e.name}"
    row = lambda label, value: (
        f'<tr><td style="padding:6px 12px 6px 0;color:#615243;font-size:13px;vertical-align:top">{label}</td>'
        f'<td style="padding:6px 0;font-size:13px;color:#2b241d;font-weight:600">{escape(value)}</td></tr>'
    )
    html = (
        '<table role="presentation" width="100%" style="background:#fcfaf6;padding:24px">'
        '<tr><td style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">'
        f'<p style="font-size:18px;color:#2b241d;margin:0 0 12px"><strong>New enquiry registered</strong></p>'
        '<table role="presentation">'
        + row("Customer", e.name)
        + row("Mobile", e.phone)
        + row("Address", e.address)
        + row("Treatment", e.treatment_type)
        + row("Preferred date", e.preferred_date)
        + row("Preferred slot", e.preferred_slot)
        + '</table>'
        '<p style="font-size:13px;color:#615243;margin-top:16px">Call the customer to confirm the visit.</p>'
        f'<p style="font-size:12px;color:#a89988;margin-top:20px">Sent by {escape(EMAIL_FROM_NAME)}. We never ask for your password or card details by email.</p>'
        '</td></tr></table>'
    )
    email_id = await send_email(to=OWNER_EMAIL, subject=subject, html=html)
    if email_id:
        logging.getLogger(__name__).info("Owner notified for enquiry %s (email %s)", e.id, email_id)
    else:
        logging.getLogger(__name__).warning("Owner notification failed for enquiry %s", e.id)


# ---------------- Auth endpoints ----------------

@api_router.post("/auth/login")
async def login(input: LoginInput, request: Request, response: Response):
    email = input.email.strip().lower()
    identifier = f"{request.client.host if request.client else 'unknown'}:{email}"
    await check_lockout(identifier)
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not verify_password(input.password, user.get("password_hash", "")):
        await record_failed_attempt(identifier)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await db.login_attempts.update_one({"identifier": identifier}, {"$set": {"count": 0, "locked_until": None}})
    access = create_access_token(user["id"], user["email"])
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    user.pop("password_hash", None)
    return user


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"status": "logged_out"}


@api_router.get("/auth/me")
async def me(user=Depends(get_current_user)):
    return user


@api_router.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    access = create_access_token(user["id"], user["email"])
    response.set_cookie(key="access_token", value=access, httponly=True, secure=True, samesite="none", max_age=900, path="/")
    return {"status": "refreshed"}


@api_router.post("/auth/forgot-password")
async def forgot_password(input: LoginInput):
    email = input.email.strip().lower()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if user:
        token = secrets.token_urlsafe(32)
        await db.password_reset_tokens.insert_one({
            "token": token,
            "user_id": user["id"],
            "expires_at": datetime.now(timezone.utc) + timedelta(hours=1),
            "used": False,
        })
        logging.getLogger(__name__).info("Password reset link for %s: /owner/reset?token=%s", email, token)
    return {"status": "ok"}


# ---------------- Enquiry endpoints ----------------

@api_router.post("/enquiries", response_model=Enquiry)
async def create_enquiry(input: EnquiryCreate):
    enquiry = Enquiry(**input.model_dump())
    await db.enquiries.insert_one(enquiry.model_dump())
    asyncio.create_task(notify_owner_of_enquiry(enquiry))
    return enquiry


@api_router.get("/enquiries", response_model=List[Enquiry])
async def list_enquiries(user=Depends(get_current_user), limit: int = Query(200, ge=1, le=500)):
    return await db.enquiries.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)


@api_router.patch("/enquiries/{enquiry_id}", response_model=Enquiry)
async def update_enquiry_status(enquiry_id: str, input: EnquiryStatusUpdate, user=Depends(get_current_user)):
    result = await db.enquiries.find_one_and_update(
        {"id": enquiry_id},
        {"$set": {"status": input.status}},
        return_document=True,
        projection={"_id": 0},
    )
    if not result:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return result


@api_router.post("/enquiries/{enquiry_id}/reschedule", response_model=Enquiry)
async def request_reschedule(enquiry_id: str, input: RescheduleRequest):
    enquiry = await db.enquiries.find_one({"id": enquiry_id}, {"_id": 0})
    if not enquiry:
        raise HTTPException(status_code=404, detail="Booking not found")
    if enquiry.get("status") == "done":
        raise HTTPException(status_code=400, detail="This visit is already completed")
    enquiry["preferred_date"] = input.new_date
    enquiry["preferred_slot"] = input.new_slot
    enquiry["status"] = "new"
    enquiry["reschedule_requested_at"] = datetime.now(timezone.utc).isoformat()
    await db.enquiries.update_one(
        {"id": enquiry_id},
        {"$set": {
            "preferred_date": input.new_date,
            "preferred_slot": input.new_slot,
            "status": "new",
            "reschedule_requested_at": enquiry["reschedule_requested_at"],
        }},
    )
    asyncio.create_task(notify_owner_of_reschedule(Enquiry(**enquiry), input.new_date, input.new_slot))
    return enquiry


@api_router.post("/enquiries/{enquiry_id}/cancel", response_model=Enquiry)
async def cancel_enquiry(enquiry_id: str):
    enquiry = await db.enquiries.find_one({"id": enquiry_id}, {"_id": 0})
    if not enquiry:
        raise HTTPException(status_code=404, detail="Booking not found")
    if enquiry.get("status") == "done":
        raise HTTPException(status_code=400, detail="This visit is already completed")
    if enquiry.get("status") == "cancelled":
        return enquiry
    enquiry["status"] = "cancelled"
    enquiry["cancelled_at"] = datetime.now(timezone.utc).isoformat()
    await db.enquiries.update_one(
        {"id": enquiry_id},
        {"$set": {"status": "cancelled", "cancelled_at": enquiry["cancelled_at"]}},
    )
    asyncio.create_task(notify_owner_of_cancellation(Enquiry(**enquiry)))
    return enquiry


@api_router.get("/reviews", response_model=List[Review])
async def list_reviews(limit: int = Query(20, ge=1, le=50)):
    return await db.reviews.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)


@api_router.post("/reviews", response_model=Review)
async def create_review(input: ReviewCreate, user=Depends(get_current_user)):
    review = Review(**input.model_dump())
    await db.reviews.insert_one(review.model_dump())
    return review


@api_router.get("/")
async def root():
    return {"message": "KeedaKleen API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com").strip().lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Owner",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user %s", admin_email)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_admin()


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()

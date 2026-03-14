from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import StreamingResponse, FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import shutil
import csv
import io
import zipfile
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'artist-catalog-vault-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 168  # 7 days

# File storage directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
(UPLOAD_DIR / "audio").mkdir(exist_ok=True)
(UPLOAD_DIR / "artwork").mkdir(exist_ok=True)

# Create the main app
app = FastAPI(title="Artist Catalog Vault API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "artist"  # artist, manager, label

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    created_at: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None

class TrackMetadata(BaseModel):
    isrc: Optional[str] = None
    producer_credits: Optional[str] = None
    songwriter_credits: Optional[str] = None
    ownership_splits: Optional[str] = None
    duration: Optional[str] = None
    bpm: Optional[int] = None
    key: Optional[str] = None

class TrackCreate(BaseModel):
    title: str
    artist_name: str
    featured_artists: Optional[str] = None
    release_date: Optional[str] = None
    genre: Optional[str] = None
    album: Optional[str] = None
    tags: Optional[List[str]] = []
    metadata: Optional[TrackMetadata] = None

class TrackUpdate(BaseModel):
    title: Optional[str] = None
    artist_name: Optional[str] = None
    featured_artists: Optional[str] = None
    release_date: Optional[str] = None
    genre: Optional[str] = None
    album: Optional[str] = None
    tags: Optional[List[str]] = None
    metadata: Optional[TrackMetadata] = None

class TrackResponse(BaseModel):
    id: str
    title: str
    artist_name: str
    featured_artists: Optional[str] = None
    release_date: Optional[str] = None
    genre: Optional[str] = None
    album: Optional[str] = None
    tags: List[str] = []
    metadata: Optional[dict] = None
    audio_file: Optional[str] = None
    artwork_file: Optional[str] = None
    user_id: str
    created_at: str
    updated_at: str

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=dict)
async def register(user: UserCreate):
    # Check if email exists
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "id": user_id,
        "email": user.email,
        "password": hash_password(user.password),
        "name": user.name,
        "role": user.role,
        "created_at": now
    }
    
    await db.users.insert_one(user_doc)
    token = create_token(user_id, user.email)
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user.email,
            "name": user.name,
            "role": user.role,
            "created_at": now
        }
    }

@api_router.post("/auth/login", response_model=dict)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"])
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
            "created_at": user["created_at"]
        }
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(**current_user)

@api_router.put("/auth/profile", response_model=UserResponse)
async def update_profile(update: UserUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    if update_data:
        await db.users.update_one({"id": current_user["id"]}, {"$set": update_data})
    
    user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0, "password": 0})
    return UserResponse(**user)

# ==================== TRACK ROUTES ====================

@api_router.post("/tracks", response_model=TrackResponse)
async def create_track(track: TrackCreate, current_user: dict = Depends(get_current_user)):
    track_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    track_doc = {
        "id": track_id,
        "title": track.title,
        "artist_name": track.artist_name,
        "featured_artists": track.featured_artists,
        "release_date": track.release_date,
        "genre": track.genre,
        "album": track.album,
        "tags": track.tags or [],
        "metadata": track.metadata.model_dump() if track.metadata else {},
        "audio_file": None,
        "artwork_file": None,
        "user_id": current_user["id"],
        "created_at": now,
        "updated_at": now
    }
    
    await db.tracks.insert_one(track_doc)
    track_doc.pop("_id", None)
    return TrackResponse(**track_doc)

@api_router.get("/tracks", response_model=List[TrackResponse])
async def get_tracks(
    search: Optional[str] = Query(None),
    genre: Optional[str] = Query(None),
    album: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    sort_by: Optional[str] = Query("created_at"),
    sort_order: Optional[str] = Query("desc"),
    current_user: dict = Depends(get_current_user)
):
    query = {"user_id": current_user["id"]}
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"artist_name": {"$regex": search, "$options": "i"}},
            {"featured_artists": {"$regex": search, "$options": "i"}}
        ]
    
    if genre:
        query["genre"] = genre
    
    if album:
        query["album"] = album
    
    if tag:
        query["tags"] = tag
    
    sort_dir = -1 if sort_order == "desc" else 1
    
    tracks = await db.tracks.find(query, {"_id": 0}).sort(sort_by, sort_dir).to_list(1000)
    return [TrackResponse(**track) for track in tracks]

@api_router.get("/tracks/stats", response_model=dict)
async def get_track_stats(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    
    total_tracks = await db.tracks.count_documents({"user_id": user_id})
    
    # Get unique albums
    albums = await db.tracks.distinct("album", {"user_id": user_id, "album": {"$ne": None, "$ne": ""}})
    
    # Get unique genres
    genres = await db.tracks.distinct("genre", {"user_id": user_id, "genre": {"$ne": None, "$ne": ""}})
    
    # Get tracks with audio files
    tracks_with_audio = await db.tracks.count_documents({"user_id": user_id, "audio_file": {"$ne": None}})
    
    # Recent tracks
    recent_tracks = await db.tracks.find(
        {"user_id": user_id}, 
        {"_id": 0}
    ).sort("created_at", -1).limit(5).to_list(5)
    
    return {
        "total_tracks": total_tracks,
        "total_albums": len(albums),
        "total_genres": len(genres),
        "tracks_with_audio": tracks_with_audio,
        "recent_tracks": recent_tracks,
        "genres": genres[:10],
        "albums": albums[:10]
    }

@api_router.get("/tracks/{track_id}", response_model=TrackResponse)
async def get_track(track_id: str, current_user: dict = Depends(get_current_user)):
    track = await db.tracks.find_one(
        {"id": track_id, "user_id": current_user["id"]}, 
        {"_id": 0}
    )
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    return TrackResponse(**track)

@api_router.put("/tracks/{track_id}", response_model=TrackResponse)
async def update_track(
    track_id: str, 
    update: TrackUpdate, 
    current_user: dict = Depends(get_current_user)
):
    track = await db.tracks.find_one({"id": track_id, "user_id": current_user["id"]})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    if "metadata" in update_data and update_data["metadata"]:
        update_data["metadata"] = update_data["metadata"].model_dump() if hasattr(update_data["metadata"], 'model_dump') else update_data["metadata"]
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.tracks.update_one({"id": track_id}, {"$set": update_data})
    
    updated_track = await db.tracks.find_one({"id": track_id}, {"_id": 0})
    return TrackResponse(**updated_track)

@api_router.delete("/tracks/{track_id}")
async def delete_track(track_id: str, current_user: dict = Depends(get_current_user)):
    track = await db.tracks.find_one({"id": track_id, "user_id": current_user["id"]})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    # Delete associated files
    if track.get("audio_file"):
        audio_path = UPLOAD_DIR / "audio" / track["audio_file"]
        if audio_path.exists():
            audio_path.unlink()
    
    if track.get("artwork_file"):
        artwork_path = UPLOAD_DIR / "artwork" / track["artwork_file"]
        if artwork_path.exists():
            artwork_path.unlink()
    
    await db.tracks.delete_one({"id": track_id})
    return {"message": "Track deleted successfully"}

# ==================== FILE UPLOAD ROUTES ====================

@api_router.post("/tracks/{track_id}/audio")
async def upload_audio(
    track_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    track = await db.tracks.find_one({"id": track_id, "user_id": current_user["id"]})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    # Validate file type
    allowed_types = ["audio/wav", "audio/mpeg", "audio/mp3", "audio/x-wav"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only WAV and MP3 files are allowed")
    
    # Generate unique filename
    ext = Path(file.filename).suffix or ".mp3"
    filename = f"{track_id}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = UPLOAD_DIR / "audio" / filename
    
    # Delete old file if exists
    if track.get("audio_file"):
        old_path = UPLOAD_DIR / "audio" / track["audio_file"]
        if old_path.exists():
            old_path.unlink()
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update track
    await db.tracks.update_one(
        {"id": track_id},
        {"$set": {"audio_file": filename, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Audio uploaded successfully", "filename": filename}

@api_router.post("/tracks/{track_id}/artwork")
async def upload_artwork(
    track_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    track = await db.tracks.find_one({"id": track_id, "user_id": current_user["id"]})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/jpg"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only JPG and PNG files are allowed")
    
    # Generate unique filename
    ext = Path(file.filename).suffix or ".jpg"
    filename = f"{track_id}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = UPLOAD_DIR / "artwork" / filename
    
    # Delete old file if exists
    if track.get("artwork_file"):
        old_path = UPLOAD_DIR / "artwork" / track["artwork_file"]
        if old_path.exists():
            old_path.unlink()
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update track
    await db.tracks.update_one(
        {"id": track_id},
        {"$set": {"artwork_file": filename, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Artwork uploaded successfully", "filename": filename}

@api_router.get("/files/audio/{filename}")
async def get_audio_file(filename: str, current_user: dict = Depends(get_current_user)):
    file_path = UPLOAD_DIR / "audio" / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

@api_router.get("/files/artwork/{filename}")
async def get_artwork_file(filename: str, current_user: dict = Depends(get_current_user)):
    file_path = UPLOAD_DIR / "artwork" / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

# ==================== EXPORT ROUTES ====================

@api_router.get("/export/csv")
async def export_csv(current_user: dict = Depends(get_current_user)):
    tracks = await db.tracks.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(10000)
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    headers = [
        "Title", "Artist", "Featured Artists", "Release Date", "Genre", "Album",
        "ISRC", "Producer Credits", "Songwriter Credits", "Ownership Splits",
        "Duration", "BPM", "Key", "Tags", "Audio File", "Artwork File", "Created At"
    ]
    writer.writerow(headers)
    
    # Data
    for track in tracks:
        metadata = track.get("metadata", {}) or {}
        row = [
            track.get("title", ""),
            track.get("artist_name", ""),
            track.get("featured_artists", ""),
            track.get("release_date", ""),
            track.get("genre", ""),
            track.get("album", ""),
            metadata.get("isrc", ""),
            metadata.get("producer_credits", ""),
            metadata.get("songwriter_credits", ""),
            metadata.get("ownership_splits", ""),
            metadata.get("duration", ""),
            metadata.get("bpm", ""),
            metadata.get("key", ""),
            "|".join(track.get("tags", [])),
            track.get("audio_file", ""),
            track.get("artwork_file", ""),
            track.get("created_at", "")
        ]
        writer.writerow(row)
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=catalog_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"}
    )

@api_router.get("/export/zip")
async def export_zip(current_user: dict = Depends(get_current_user)):
    tracks = await db.tracks.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(10000)
    
    # Create in-memory zip
    zip_buffer = io.BytesIO()
    
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        # Add CSV
        csv_output = io.StringIO()
        writer = csv.writer(csv_output)
        headers = ["Title", "Artist", "Genre", "Album", "ISRC", "Audio File", "Artwork File"]
        writer.writerow(headers)
        
        for track in tracks:
            metadata = track.get("metadata", {}) or {}
            writer.writerow([
                track.get("title", ""),
                track.get("artist_name", ""),
                track.get("genre", ""),
                track.get("album", ""),
                metadata.get("isrc", ""),
                track.get("audio_file", ""),
                track.get("artwork_file", "")
            ])
        
        zip_file.writestr("catalog.csv", csv_output.getvalue())
        
        # Add audio and artwork files
        for track in tracks:
            if track.get("audio_file"):
                audio_path = UPLOAD_DIR / "audio" / track["audio_file"]
                if audio_path.exists():
                    zip_file.write(audio_path, f"audio/{track['audio_file']}")
            
            if track.get("artwork_file"):
                artwork_path = UPLOAD_DIR / "artwork" / track["artwork_file"]
                if artwork_path.exists():
                    zip_file.write(artwork_path, f"artwork/{track['artwork_file']}")
    
    zip_buffer.seek(0)
    
    return StreamingResponse(
        iter([zip_buffer.getvalue()]),
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename=catalog_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.zip"}
    )

# ==================== UTILITY ROUTES ====================

@api_router.get("/genres")
async def get_genres(current_user: dict = Depends(get_current_user)):
    genres = await db.tracks.distinct("genre", {"user_id": current_user["id"], "genre": {"$ne": None, "$ne": ""}})
    return {"genres": genres}

@api_router.get("/albums")
async def get_albums(current_user: dict = Depends(get_current_user)):
    albums = await db.tracks.distinct("album", {"user_id": current_user["id"], "album": {"$ne": None, "$ne": ""}})
    return {"albums": albums}

@api_router.get("/tags")
async def get_tags(current_user: dict = Depends(get_current_user)):
    pipeline = [
        {"$match": {"user_id": current_user["id"]}},
        {"$unwind": "$tags"},
        {"$group": {"_id": "$tags"}},
        {"$sort": {"_id": 1}}
    ]
    result = await db.tracks.aggregate(pipeline).to_list(100)
    return {"tags": [item["_id"] for item in result if item["_id"]]}

@api_router.get("/")
async def root():
    return {"message": "Artist Catalog Vault API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

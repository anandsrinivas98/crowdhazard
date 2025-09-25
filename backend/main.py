from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
import os
import shutil
from datetime import datetime
import uuid

from database import get_db, engine
from models import Base, HazardReport, SocialMediaPost, User
from schemas import HazardReportCreate, HazardReportResponse, SocialMediaAnalytics, UserCreate, UserResponse, Token
from services.social_media_service import SocialMediaService
from services.sentiment_analysis import SentimentAnalyzer
from passlib.context import CryptContext
from jose import jwt, JWTError
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from datetime import timedelta

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="OceanGuard API",
    description="API for Ocean Hazard Reporting and Social Media Analytics",
    version="1.0.0",
    swagger_ui_parameters={"useLocalAssets": True}
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Mount static files
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Initialize services
social_media_service = SocialMediaService()
sentiment_analyzer = SentimentAnalyzer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(status_code=401, detail="Could not validate credentials")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = int(payload.get("sub"))
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user

@app.get("/")
async def root():
    return {"message": "OceanGuard API - Protecting our oceans together"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

# Hazard Reports Endpoints
@app.post("/api/hazards", response_model=HazardReportResponse)
async def create_hazard_report(
    type: str = Form(...),
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    images: List[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    try:
        # Create hazard report
        hazard_data = {
            "type": type,
            "description": description,
            "latitude": latitude,
            "longitude": longitude,
            "created_at": datetime.utcnow()
        }
        
        hazard_report = HazardReport(**hazard_data)
        db.add(hazard_report)
        db.commit()
        db.refresh(hazard_report)
        
        # Handle image uploads
        if images:
            image_urls = []
            for image in images:
                if image.filename:
                    # Generate unique filename
                    file_extension = os.path.splitext(image.filename)[1]
                    unique_filename = f"{uuid.uuid4()}{file_extension}"
                    file_path = os.path.join(UPLOAD_DIR, unique_filename)
                    
                    # Save file
                    with open(file_path, "wb") as buffer:
                        shutil.copyfileobj(image.file, buffer)
                    
                    image_urls.append(f"/uploads/{unique_filename}")
            
            # Update hazard report with image URLs
            hazard_report.images = ",".join(image_urls)
            db.commit()
        
        return hazard_report
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# Auth endpoints
@app.post("/api/auth/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = pwd_context.hash(user.password)
    db_user = User(email=user.email, name=user.name, hashed_password=hashed)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not pwd_context.verify(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/api/hazards", response_model=List[HazardReportResponse])
async def get_hazard_reports(
    skip: int = 0,
    limit: int = 100,
    hazard_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(HazardReport)
    
    if hazard_type and hazard_type != "all":
        query = query.filter(HazardReport.type == hazard_type)
    
    hazards = query.offset(skip).limit(limit).all()
    return hazards

@app.get("/api/hazards/{hazard_id}", response_model=HazardReportResponse)
async def get_hazard_report(hazard_id: int, db: Session = Depends(get_db)):
    hazard = db.query(HazardReport).filter(HazardReport.id == hazard_id).first()
    if not hazard:
        raise HTTPException(status_code=404, detail="Hazard report not found")
    return hazard

# Social Media Analytics Endpoints
@app.get("/api/social-media/analytics")
async def get_social_media_analytics():
    try:
        # Get analytics data
        analytics = await social_media_service.get_analytics()
        return analytics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/social-media/posts")
async def get_social_media_posts(
    platform: Optional[str] = None,
    sentiment: Optional[str] = None,
    limit: int = 50
):
    try:
        posts = await social_media_service.get_posts(
            platform=platform,
            sentiment=sentiment,
            limit=limit
        )
        return posts
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/social-media/analyze")
async def analyze_social_media_content(
    content: str,
    platform: str = "twitter"
):
    try:
        # Perform sentiment analysis
        sentiment_result = sentiment_analyzer.analyze(content)
        
        # Extract keywords
        keywords = sentiment_analyzer.extract_keywords(content)
        
        return {
            "content": content,
            "platform": platform,
            "sentiment": sentiment_result,
            "keywords": keywords,
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Dashboard Statistics
@app.get("/api/dashboard/stats")
async def get_dashboard_stats(db: Session = Depends(get_db)):
    try:
        # Get basic statistics
        total_hazards = db.query(HazardReport).count()
        
        # Get hazards by type
        hazards_by_type = db.query(
            HazardReport.type,
            func.count(HazardReport.id).label('count')
        ).group_by(HazardReport.type).all()
        
        # Get recent hazards (last 7 days)
        from datetime import timedelta
        recent_date = datetime.utcnow() - timedelta(days=7)
        recent_hazards = db.query(HazardReport).filter(
            HazardReport.created_at >= recent_date
        ).count()
        
        # Get social media analytics
        social_analytics = await social_media_service.get_analytics()
        
        return {
            "total_hazards": total_hazards,
            "recent_hazards": recent_hazards,
            "hazards_by_type": [{"type": h.type, "count": h.count} for h in hazards_by_type],
            "social_media": social_analytics
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: str
    name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class HazardReportBase(BaseModel):
    type: str
    description: str
    latitude: float
    longitude: float
    images: Optional[str] = None
    reporter_id: Optional[str] = None
    country: Optional[str] = None
    severity: str = "medium"
    status: str = "reported"

class HazardReportCreate(HazardReportBase):
    pass

class HazardReportResponse(HazardReportBase):
    id: int
    verified: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class SocialMediaPostBase(BaseModel):
    platform: str
    post_id: str
    content: str
    author: Optional[str] = None
    author_handle: Optional[str] = None
    sentiment: Optional[str] = None
    sentiment_score: Optional[float] = None
    keywords: Optional[str] = None
    engagement_count: int = 0
    hashtags: Optional[str] = None
    location: Optional[str] = None

class SocialMediaPostCreate(SocialMediaPostBase):
    pass

class SocialMediaPostResponse(SocialMediaPostBase):
    id: int
    created_at: datetime
    processed_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class SocialMediaAnalytics(BaseModel):
    total_mentions: int
    positive_sentiment: float
    negative_sentiment: float
    neutral_sentiment: float
    top_hashtags: List[dict]
    platform_distribution: List[dict]
    sentiment_trend: List[dict]
    engagement_rate: float
    top_keywords: List[str]

class DashboardStats(BaseModel):
    total_hazards: int
    recent_hazards: int
    hazards_by_type: List[dict]
    social_media: SocialMediaAnalytics

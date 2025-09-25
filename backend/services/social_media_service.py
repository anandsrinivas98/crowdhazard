import asyncio
import json
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import random

class SocialMediaService:
    def __init__(self):
        self.platforms = ["twitter", "instagram", "facebook", "tiktok", "linkedin"]
        self.hashtags = [
            "#OceanCleanup", "#PlasticPollution", "#MarineLife", "#ClimateChange",
            "#Sustainability", "#OceanConservation", "#SaveTheOceans", "#BluePlanet",
            "#OceanHealth", "#MarineProtection", "#OceanAwareness", "#CleanOceans"
        ]
        self.keywords = [
            "ocean", "marine", "plastic", "pollution", "conservation", "sustainability",
            "climate", "environment", "ecosystem", "biodiversity", "cleanup", "waste"
        ]

    async def get_analytics(self) -> Dict:
        """Get social media analytics data"""
        return {
            "total_mentions": random.randint(10000, 50000),
            "positive_sentiment": round(random.uniform(0.5, 0.8), 2),
            "negative_sentiment": round(random.uniform(0.1, 0.3), 2),
            "neutral_sentiment": round(random.uniform(0.1, 0.3), 2),
            "top_hashtags": self._generate_hashtag_data(),
            "platform_distribution": self._generate_platform_data(),
            "sentiment_trend": self._generate_sentiment_trend(),
            "engagement_rate": round(random.uniform(0.05, 0.15), 3),
            "top_keywords": random.sample(self.keywords, 10)
        }

    async def get_posts(
        self,
        platform: Optional[str] = None,
        sentiment: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict]:
        """Get social media posts"""
        posts = []
        
        for i in range(min(limit, 50)):
            post = {
                "id": f"post_{i+1}",
                "platform": random.choice(self.platforms) if not platform else platform,
                "content": self._generate_post_content(),
                "author": f"@user_{i+1}",
                "sentiment": random.choice(["positive", "negative", "neutral"]),
                "engagement_count": random.randint(10, 5000),
                "hashtags": random.sample(self.hashtags, random.randint(1, 3)),
                "created_at": datetime.utcnow() - timedelta(days=random.randint(0, 30)),
                "location": random.choice(["Global", "California", "Australia", "Europe", "Asia"])
            }
            
            if not sentiment or post["sentiment"] == sentiment:
                posts.append(post)
        
        return posts

    def _generate_hashtag_data(self) -> List[Dict]:
        """Generate hashtag distribution data"""
        hashtag_data = []
        for hashtag in self.hashtags[:6]:
            hashtag_data.append({
                "hashtag": hashtag,
                "count": random.randint(100, 2000),
                "trend": random.choice(["up", "down", "stable"])
            })
        return sorted(hashtag_data, key=lambda x: x["count"], reverse=True)

    def _generate_platform_data(self) -> List[Dict]:
        """Generate platform distribution data"""
        platform_data = []
        for platform in self.platforms:
            platform_data.append({
                "platform": platform.title(),
                "mentions": random.randint(500, 5000),
                "engagement_rate": round(random.uniform(0.05, 0.20), 3)
            })
        return sorted(platform_data, key=lambda x: x["mentions"], reverse=True)

    def _generate_sentiment_trend(self) -> List[Dict]:
        """Generate sentiment trend data"""
        trend_data = []
        base_date = datetime.utcnow() - timedelta(days=7)
        
        for i in range(7):
            date = base_date + timedelta(days=i)
            trend_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "positive": random.randint(40, 70),
                "negative": random.randint(15, 35),
                "neutral": random.randint(10, 25)
            })
        
        return trend_data

    def _generate_post_content(self) -> str:
        """Generate realistic social media post content"""
        templates = [
            "Just witnessed {event} off the coast. This needs immediate attention! {hashtags}",
            "Amazing {action} by local volunteers. Every small action counts! 🌊 {hashtags}",
            "New study shows {statistic} affected by {issue}. Time for action! {hashtags}",
            "Beautiful {location} but concerned about {concern}. We need to do better. {hashtags}",
            "Proud to be part of {initiative}. Together we can {goal}! {hashtags}"
        ]
        
        events = ["a massive oil spill", "plastic pollution", "marine debris", "chemical contamination"]
        actions = ["cleanup effort", "conservation work", "environmental initiative", "ocean protection"]
        statistics = ["90% of marine life", "millions of tons of plastic", "thousands of species"]
        issues = ["plastic pollution", "climate change", "overfishing", "habitat destruction"]
        locations = ["beach", "ocean", "coastal area", "marine sanctuary"]
        concerns = ["plastic waste", "water quality", "marine life", "ecosystem health"]
        initiatives = ["ocean cleanup", "marine conservation", "environmental protection", "sustainability"]
        goals = ["save our oceans", "protect marine life", "reduce pollution", "create change"]
        
        template = random.choice(templates)
        hashtags = " ".join(random.sample(self.hashtags, random.randint(1, 3)))
        
        content = template.format(
            event=random.choice(events),
            action=random.choice(actions),
            statistic=random.choice(statistics),
            issue=random.choice(issues),
            location=random.choice(locations),
            concern=random.choice(concerns),
            initiative=random.choice(initiatives),
            goal=random.choice(goals),
            hashtags=hashtags
        )
        
        return content

    async def fetch_twitter_posts(self, query: str, count: int = 100) -> List[Dict]:
        """Fetch posts from Twitter (mock implementation)"""
        # In a real implementation, this would use the Twitter API
        posts = []
        for i in range(count):
            posts.append({
                "id": f"twitter_{i+1}",
                "content": self._generate_post_content(),
                "author": f"@twitter_user_{i+1}",
                "created_at": datetime.utcnow() - timedelta(days=random.randint(0, 30)),
                "engagement": {
                    "likes": random.randint(0, 1000),
                    "retweets": random.randint(0, 500),
                    "replies": random.randint(0, 100)
                }
            })
        return posts

    async def fetch_instagram_posts(self, hashtag: str, count: int = 100) -> List[Dict]:
        """Fetch posts from Instagram (mock implementation)"""
        # In a real implementation, this would use the Instagram API
        posts = []
        for i in range(count):
            posts.append({
                "id": f"instagram_{i+1}",
                "content": self._generate_post_content(),
                "author": f"@instagram_user_{i+1}",
                "created_at": datetime.utcnow() - timedelta(days=random.randint(0, 30)),
                "engagement": {
                    "likes": random.randint(0, 5000),
                    "comments": random.randint(0, 200)
                }
            })
        return posts

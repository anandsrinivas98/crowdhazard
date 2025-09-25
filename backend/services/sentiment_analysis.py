import re
import json
from typing import Dict, List, Tuple
from textblob import TextBlob
try:
    import spacy as _spacy
    _SPACY_AVAILABLE = True
except ImportError:
    _spacy = None
    _SPACY_AVAILABLE = False
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

# Download required NLTK data
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('vader_lexicon', quiet=True)
except:
    pass

class SentimentAnalyzer:
    def __init__(self):
        self.nlp = None
        if _SPACY_AVAILABLE:
            try:
                # Try to load spaCy model
                self.nlp = _spacy.load("en_core_web_sm")
            except OSError:
                print("spaCy model not found. Install with: python -m spacy download en_core_web_sm")
        
        # Initialize NLTK sentiment analyzer
        try:
            from nltk.sentiment import SentimentIntensityAnalyzer
            self.sia = SentimentIntensityAnalyzer()
        except:
            self.sia = None
        
        # Ocean-related keywords for enhanced analysis
        self.ocean_keywords = [
            "ocean", "marine", "sea", "water", "beach", "coast", "shore",
            "plastic", "pollution", "waste", "trash", "litter", "cleanup",
            "conservation", "protection", "environment", "ecosystem",
            "biodiversity", "sustainability", "climate", "global warming"
        ]
        
        # Positive sentiment indicators
        self.positive_words = [
            "clean", "beautiful", "amazing", "wonderful", "great", "excellent",
            "successful", "effective", "helpful", "inspiring", "hopeful",
            "progress", "improvement", "solution", "action", "change"
        ]
        
        # Negative sentiment indicators
        self.negative_words = [
            "polluted", "dirty", "terrible", "awful", "disgusting", "horrible",
            "destruction", "damage", "harm", "threat", "danger", "crisis",
            "emergency", "urgent", "critical", "alarming", "concerning"
        ]

    def analyze(self, text: str) -> Dict:
        """Perform comprehensive sentiment analysis on text"""
        if not text or not text.strip():
            return {
                "sentiment": "neutral",
                "score": 0.0,
                "confidence": 0.0,
                "breakdown": {"positive": 0.0, "negative": 0.0, "neutral": 1.0}
            }
        
        # Clean and preprocess text
        cleaned_text = self._clean_text(text)
        
        # Get sentiment scores from different methods
        textblob_score = self._analyze_textblob(cleaned_text)
        nltk_score = self._analyze_nltk(cleaned_text)
        keyword_score = self._analyze_keywords(cleaned_text)
        
        # Combine scores with weights
        combined_score = (
            textblob_score * 0.4 +
            nltk_score * 0.4 +
            keyword_score * 0.2
        )
        
        # Determine sentiment category
        if combined_score > 0.1:
            sentiment = "positive"
        elif combined_score < -0.1:
            sentiment = "negative"
        else:
            sentiment = "neutral"
        
        # Calculate confidence
        confidence = abs(combined_score)
        
        # Calculate breakdown
        breakdown = self._calculate_breakdown(combined_score)
        
        return {
            "sentiment": sentiment,
            "score": round(combined_score, 3),
            "confidence": round(confidence, 3),
            "breakdown": breakdown,
            "keywords_found": self._find_ocean_keywords(cleaned_text)
        }

    def extract_keywords(self, text: str, max_keywords: int = 10) -> List[str]:
        """Extract keywords from text"""
        if not text or not text.strip():
            return []
        
        cleaned_text = self._clean_text(text)
        
        # Tokenize and remove stopwords
        tokens = word_tokenize(cleaned_text.lower())
        stop_words = set(stopwords.words('english'))
        tokens = [token for token in tokens if token not in stop_words and len(token) > 2]
        
        # Use spaCy for better keyword extraction if available
        if self.nlp:
            doc = self.nlp(cleaned_text)
            keywords = []
            for token in doc:
                if (token.pos_ in ['NOUN', 'ADJ', 'VERB'] and 
                    not token.is_stop and 
                    not token.is_punct and 
                    len(token.text) > 2):
                    keywords.append(token.lemma_.lower())
        else:
            keywords = tokens
        
        # Count keyword frequency
        keyword_freq = {}
        for keyword in keywords:
            keyword_freq[keyword] = keyword_freq.get(keyword, 0) + 1
        
        # Sort by frequency and return top keywords
        sorted_keywords = sorted(keyword_freq.items(), key=lambda x: x[1], reverse=True)
        return [keyword for keyword, freq in sorted_keywords[:max_keywords]]

    def _clean_text(self, text: str) -> str:
        """Clean and preprocess text"""
        # Remove URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        # Remove mentions and hashtags (but keep the content)
        text = re.sub(r'@\w+', '', text)
        text = re.sub(r'#(\w+)', r'\1', text)
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def _analyze_textblob(self, text: str) -> float:
        """Analyze sentiment using TextBlob"""
        try:
            blob = TextBlob(text)
            return blob.sentiment.polarity
        except:
            return 0.0

    def _analyze_nltk(self, text: str) -> float:
        """Analyze sentiment using NLTK VADER"""
        if not self.sia:
            return 0.0
        
        try:
            scores = self.sia.polarity_scores(text)
            # Convert compound score to -1 to 1 range
            return scores['compound']
        except:
            return 0.0

    def _analyze_keywords(self, text: str) -> float:
        """Analyze sentiment based on ocean-related keywords"""
        text_lower = text.lower()
        
        positive_count = sum(1 for word in self.positive_words if word in text_lower)
        negative_count = sum(1 for word in self.negative_words if word in text_lower)
        
        if positive_count + negative_count == 0:
            return 0.0
        
        return (positive_count - negative_count) / (positive_count + negative_count)

    def _find_ocean_keywords(self, text: str) -> List[str]:
        """Find ocean-related keywords in text"""
        text_lower = text.lower()
        found_keywords = [keyword for keyword in self.ocean_keywords if keyword in text_lower]
        return found_keywords

    def _calculate_breakdown(self, score: float) -> Dict[str, float]:
        """Calculate sentiment breakdown"""
        if score > 0:
            positive = min(score, 1.0)
            negative = 0.0
            neutral = 1.0 - positive
        elif score < 0:
            negative = min(abs(score), 1.0)
            positive = 0.0
            neutral = 1.0 - negative
        else:
            positive = 0.0
            negative = 0.0
            neutral = 1.0
        
        return {
            "positive": round(positive, 3),
            "negative": round(negative, 3),
            "neutral": round(neutral, 3)
        }

    def batch_analyze(self, texts: List[str]) -> List[Dict]:
        """Analyze multiple texts in batch"""
        results = []
        for text in texts:
            results.append(self.analyze(text))
        return results

    def get_sentiment_trend(self, texts_with_dates: List[Tuple[str, str]]) -> List[Dict]:
        """Analyze sentiment trend over time"""
        # Group texts by date and analyze
        date_sentiments = {}
        for text, date in texts_with_dates:
            if date not in date_sentiments:
                date_sentiments[date] = []
            date_sentiments[date].append(text)
        
        trend_data = []
        for date, texts in date_sentiments.items():
            sentiments = [self.analyze(text) for text in texts]
            avg_score = sum(s['score'] for s in sentiments) / len(sentiments)
            
            trend_data.append({
                "date": date,
                "average_score": round(avg_score, 3),
                "sentiment": "positive" if avg_score > 0.1 else "negative" if avg_score < -0.1 else "neutral",
                "count": len(texts)
            })
        
        return sorted(trend_data, key=lambda x: x['date'])

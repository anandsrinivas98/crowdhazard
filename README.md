# OceanGuard - Ocean Hazard Reporting & Social Media Analytics Platform

![OceanGuard Logo](https://img.shields.io/badge/OceanGuard-Protecting%20Oceans-blue?style=for-the-badge&logo=waves)

A comprehensive, animated web application for crowdsourced ocean hazard reporting and social media analytics. Built with modern technologies and beautiful UI/UX to empower global ocean conservation efforts.

## 🌊 Features

### Frontend (React + Tailwind + Framer Motion)
- **Animated Ocean-Themed UI**: Beautiful blue gradients and wave-like transitions
- **Interactive Navigation**: Smooth animated navigation bar with logo and menu
- **Hazard Reporting Form**: 
  - Interactive map picker with Leaflet integration
  - Image upload with drag & drop
  - Animated form validation with error shake and success checkmarks
- **Interactive Map Dashboard**: 
  - Real-time crowdsourced hazard reports with animated markers
  - Hover tooltips with details and images
  - Filter and search functionality
- **Social Media Analytics**: 
  - Animated charts using Recharts
  - Sentiment analysis and trend visualization
  - Hashtag and keyword analysis
- **Smooth Animations**: 
  - Page load animations
  - Button hover effects
  - Modal popups with smooth transitions
  - Ocean-wave loading screen

### Backend (FastAPI + SQLAlchemy)
- **RESTful API**: Complete CRUD operations for hazard reports
- **Image Upload**: Support for multiple image uploads with cloud storage
- **Database Integration**: SQLite/MySQL with SQLAlchemy ORM
- **Social Media Analytics**: 
  - Sentiment analysis using spaCy and NLTK
  - Keyword extraction and trend analysis
  - Mock social media data integration
- **Real-time Data**: Live updates and notifications

### AI/NLP Integration
- **Sentiment Analysis**: Advanced NLP using HuggingFace Transformers
- **Keyword Extraction**: Automated keyword identification
- **Trend Analysis**: Social media trend monitoring
- **Content Classification**: Automatic content categorization

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Production-ready motion library
- **React Router** - Client-side routing
- **Leaflet** - Interactive maps
- **Recharts** - Composable charting library
- **Axios** - HTTP client
- **React Dropzone** - File upload component
- **Lucide React** - Beautiful icons

### Backend
- **FastAPI** - Modern, fast web framework
- **SQLAlchemy** - Python SQL toolkit
- **Pydantic** - Data validation using Python type annotations
- **Python-multipart** - File upload support
- **spaCy** - Advanced NLP library
- **NLTK** - Natural Language Toolkit
- **TextBlob** - Simple text processing
- **Pillow** - Python Imaging Library

### Database
- **SQLite** - Lightweight database (development)
- **MySQL** - Production database support

### Deployment
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and load balancer

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Docker and Docker Compose (optional)

### Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crowedforecasting
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Manual Installation

#### Frontend Setup
```bash
cd frontend
npm install
npm start
```

#### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 🎯 Usage

### Reporting Ocean Hazards
1. Navigate to "Report Hazard" page
2. Select hazard type from the animated grid
3. Provide detailed description
4. Click on the map to select location
5. Upload images (optional)
6. Submit the report

### Viewing Analytics
1. Go to "Social Media Insights" page
2. View animated charts showing:
   - Sentiment trends over time
   - Top hashtags and keywords
   - Platform performance metrics
   - Engagement statistics

### Dashboard Overview
1. Visit the "Dashboard" page
2. See real-time hazard reports on the map
3. Filter by type, date, or location
4. View detailed information in tooltips

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the backend directory:

```env
DATABASE_URL=sqlite:///./oceanguard.db
SECRET_KEY=your-secret-key-here
API_V1_STR=/api
PROJECT_NAME=OceanGuard
```

### Database Configuration
The application uses SQLite by default. For production, configure MySQL:

```env
DATABASE_URL=mysql://user:password@localhost/oceanguard
```

## 📊 API Endpoints

### Hazard Reports
- `POST /api/hazards` - Create new hazard report
- `GET /api/hazards` - Get all hazard reports
- `GET /api/hazards/{id}` - Get specific hazard report

### Social Media Analytics
- `GET /api/social-media/analytics` - Get analytics data
- `GET /api/social-media/posts` - Get social media posts
- `POST /api/social-media/analyze` - Analyze content sentiment

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## 🎨 Customization

### Themes
The application uses a custom ocean theme with Tailwind CSS. Colors can be customized in `frontend/tailwind.config.js`:

```javascript
colors: {
  ocean: {
    50: '#f0f9ff',
    500: '#0ea5e9',
    900: '#0c4a6e',
  },
  wave: {
    50: '#f0fdfa',
    500: '#14b8a6',
    900: '#134e4a',
  }
}
```

### Animations
Framer Motion animations can be customized in individual components. See `frontend/src/components/` for examples.

## 🚀 Deployment

### Production Deployment

1. **Build the application**
   ```bash
   # Frontend
   cd frontend
   npm run build
   
   # Backend
   cd backend
   pip install -r requirements.txt
   ```

2. **Configure environment variables**
   ```bash
   export DATABASE_URL=mysql://user:password@localhost/oceanguard
   export SECRET_KEY=your-production-secret-key
   ```

3. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Cloud Deployment

#### Heroku
```bash
# Install Heroku CLI
# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Deploy
git push heroku main
```

#### Vercel (Frontend)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### Render (Backend)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Ocean Conservation Organizations** - For inspiration and real-world use cases
- **Open Source Community** - For the amazing tools and libraries
- **React Team** - For the incredible framework
- **FastAPI Team** - For the modern Python web framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Framer Motion** - For the smooth animations

## 📞 Support

- **Email**: contact@oceanguard.org
- **GitHub Issues**: [Create an issue](https://github.com/your-repo/issues)
- **Documentation**: [Full documentation](https://docs.oceanguard.org)

## 🌟 Show Your Support

Give a ⭐️ if this project helped you!

---

**Made with ❤️ for Ocean Conservation**

*Protecting our oceans, one report at a time.*

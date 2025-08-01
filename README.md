# 🕵️ OfferSpy - Smart Offer Detection Platform

A full-stack application that uses AI to verify and authenticate retail offers shared by users, with gamification elements and real-time verification.

## 🚀 Features

### Core Functionality
- **📸 Image Upload & Processing** - Smart image optimization and validation
- **🤖 AI-Powered Verification** - Multi-step verification pipeline
- **📍 Location Validation** - GPS-based offer location verification
- **🎯 Duplicate Detection** - Perceptual hashing to prevent duplicate submissions
- **🏆 Gamification System** - Points, streaks, and rewards for quality submissions

### AI Verification Pipeline
1. **Image Quality Check** - Blur detection and quality assessment
2. **Duplicate Detection** - Perceptual hash comparison
3. **OCR Text Extraction** - Automatic text recognition from images
4. **Location Verification** - Geographic validation against known stores
5. **Confidence Scoring** - Weighted algorithm for verification confidence

## 🏗️ Architecture

`
offerspy-app/
├── server/                  # Node.js Backend (Express)
├── client/                  # React Frontend
├── ai-service/             # Python AI/ML Service (Flask)
├── config/                 # Configuration files
├── scripts/                # Deployment scripts
└── docker-compose.yml      # Container orchestration
`

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** authentication
- **Cloudinary** for image storage
- **Redis** for caching (optional)

### Frontend
- **React** with hooks
- **React Router** for navigation
- **React Query** for state management
- **Tailwind CSS** for styling
- **Heroicons** for icons

### AI/ML Service
- **Python Flask** API
- **OpenCV** for image processing
- **Tesseract OCR** for text extraction
- **PIL/Pillow** for image manipulation

### DevOps
- **Docker** containerization
- **Nginx** reverse proxy
- **MongoDB** database
- **Redis** caching

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Docker & Docker Compose
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository**
   `ash
   git clone <repository-url>
   cd offerspy-app
   `

2. **Set up environment variables**
   `ash
   cp .env.example .env
   # Edit .env with your actual values
   `

3. **Start with Docker Compose**
   `ash
   docker-compose up -d
   `

4. **Or run manually:**

   **Backend:**
   `ash
   cd server
   npm install
   npm start
   `

   **Frontend:**
   `ash
   cd client
   npm install
   npm start
   `

   **AI Service:**
   `ash
   cd ai-service
   pip install -r requirements.txt
   python app.py
   `

## 🔧 Configuration

### Environment Variables

`nv
# Application
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/offerspy

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AI Service
AI_SERVICE_URL=http://localhost:5001
`

## 📱 API Endpoints

### Authentication
- POST /api/auth/register - User registration
- POST /api/auth/login - User login
- GET /api/auth/profile - Get user profile

### Offers
- POST /api/offers/submit - Submit new offer
- GET /api/offers - Get offers with filters
- GET /api/offers/:id - Get specific offer
- PUT /api/offers/:id/verify - Admin verification

### Admin
- GET /api/admin/offers/pending - Get pending offers
- PUT /api/admin/offers/:id/approve - Approve offer
- PUT /api/admin/offers/:id/reject - Reject offer

## 🧪 Testing

### Backend Tests
`ash
cd server
npm test
`

### Frontend Tests
`ash
cd client
npm test
`

### AI Service Tests
`ash
cd ai-service
python -m pytest
`

## 🚀 Deployment

### Docker Production
`ash
docker-compose -f docker-compose.prod.yml up -d
`

### Manual Deployment
1. Build frontend: cd client && npm run build
2. Start backend: cd server && npm start
3. Start AI service: cd ai-service && gunicorn app:app

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: git checkout -b feature/amazing-feature
3. Commit changes: git commit -m 'Add amazing feature'
4. Push to branch: git push origin feature/amazing-feature
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔐 Security

- JWT token authentication
- Input validation and sanitization
- Rate limiting on API endpoints
- Image upload security checks
- CORS protection

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced AI models
- [ ] Social features
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] Push notifications

## 📞 Support

For support, email support@offerspy.com or create an issue in this repository.

---

**Built with ❤️ for the community**

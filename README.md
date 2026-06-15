# 🩺 AI Healthcare Voice Assistant

A comprehensive full-stack healthcare application that leverages AI-powered voice interactions for patient triage, symptom analysis, specialist mapping, and appointment booking. Built with modern technologies including FastAPI, PostgreSQL, React, and integrated with leading AI models.

---

## 🔄 System Architecture & User Flow

### System Architecture Overview
![System Architecture](image/Healthcare%20AI%20Agent/System%20Architecture.png)

### Component Architecture
![Component Architecture](image/Healthcare%20AI%20Agent/component%20architecture.png)

### Data Flow Architecture
![Data Flow Architecture](image/Healthcare%20AI%20Agent/dataflow%20architecture.png)

### Technology Stack Architecture
![Tech Stack Architecture](image/Healthcare%20AI%20Agent/techstack%20architecture.png)

### User Flow Diagrams
![User Flow 1](image/Healthcare%20AI%20Agent/userflow1.png)

![User Flow 2](image/Healthcare%20AI%20Agent/userflow2.png)

![User Flow 3](image/Healthcare%20AI%20Agent/userflow3.png)

## 🔍 Detailed Component Interaction Flow

### 1. **User Authentication Flow**
```
User Input (Email/Password) → FastAPI Login Endpoint → PostgreSQL sp_login_user → JWT Token/Session
```

### 2. **Voice Processing Pipeline**
```
Microphone → Web Speech API → Text Conversion → Phrase Array → LangGraph Processing
```

### 3. **AI Analysis Workflow**
```
Raw Symptoms → Gemini/GPT-4 → Normalized Symptoms → Specialist Mapping → Doctor Recommendations
```

### 4. **Database Integration Pattern**
```
FastAPI Endpoints → PostgreSQL Stored Procedures → Data Retrieval → JSON Response → Frontend Display
```

### 5. **Appointment Booking Chain**
```
Doctor Selection → Patient Details Fetch → Slot Validation → Appointment Creation → Payment Processing
```

---

## 🏗️ Technical Architecture Overview

The technical architecture is visualized through the comprehensive diagrams above, showing the integration between Frontend (React), Backend (FastAPI), Database (PostgreSQL), and External Services (AI APIs, Payment Gateway).

---

## 🌟 Overview

This healthcare AI assistant streamlines the patient care journey by providing:
- **Intelligent Voice Triage**: Natural language symptom collection and analysis
- **AI-Powered Diagnosis**: Advanced symptom normalization and specialist recommendation
- **Smart Doctor Matching**: Automated healthcare provider lookup based on specialization
- **Seamless Booking**: Integrated appointment scheduling with payment processing
- **Conversational Interface**: Intuitive voice-enabled user experience

---

## ✨ Key Features

### 🎤 Voice-Enabled Interaction
- Real-time speech-to-text conversion using Web Speech API
- Natural language processing for symptom collection
- Voice-guided patient triage workflow

### 🤖 AI-Powered Medical Intelligence
- Integration with Gemini and GPT-4 for symptom analysis
- LangGraph-based symptom normalization
- Intelligent specialist mapping and recommendations

### 🏥 Healthcare Management
- Comprehensive doctor database with specialization filtering
- PostgreSQL-powered efficient data retrieval
- Automated appointment scheduling system

### 💳 Payment Integration
- Secure payment processing via Razorpay
- Test mode support for development
- Transaction management and tracking

---

## 🛠️ Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | React, CSS, JavaScript | User interface and voice interactions |
| **Backend** | FastAPI, Python | API services and business logic |
| **AI/ML** | Gemini, GPT-4, LangGraph | Natural language processing and AI agents |
| **Database** | PostgreSQL | Data persistence and stored procedures |
| **Voice** | Web Speech API | Speech recognition and synthesis |
| **Payments** | Razorpay | Payment processing and gateway |
| **Deployment** | Uvicorn, Vite | Development and production servers |

---

## 📂 Project Architecture

```
healthcare-ai-assistant/
├── backend/                    # FastAPI backend services
│   ├── main.py                # Application entry point
│   ├── agents/                # LangGraph AI agents
│   ├── db/                    # Database connections and queries
│   ├── models.py              # Data models and schemas
│   ├── config.py              # Configuration management
│   └── .env                   # Environment variables (excluded from git)
│
├── frontend/                   # React frontend application
│   ├── components/            # Reusable UI components
│   ├── pages/                 # Application pages/views
│   └── .env.local             # Frontend environment variables
│
├── sql/                       # Database schema and functions
│   ├── schema.sql             # Database table definitions
│   └── functions/             # PostgreSQL stored procedures
│       ├── create_login_function.sql
│       ├── create_appointment_function.sql
│       ├── get_patient_details.sql
│       └── get_doctors_by_specialist.sql
│
├── requirements.txt           # Python dependencies
├── package.json              # Node.js dependencies
├── .gitignore                # Git ignore rules
└── README.md                 # Project documentation
```

---

## 🚀 Quick Start Guide

### Prerequisites

- **Python 3.8+**
- **Node.js 16+**
- **PostgreSQL 12+**
- **Git**

### 1. 🗄️ Database Setup

#### Create Database and User
```bash
psql -U postgres
```

```sql
CREATE DATABASE healthcare;
CREATE USER fastapi_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE healthcare TO fastapi_user;
\q
```

#### Initialize Schema and Functions
```bash
psql -U fastapi_user -d healthcare -f sql/schema.sql
```

```bash
psql -U fastapi_user -d healthcare -f sql/functions/create_login_function.sql
```

```bash
psql -U fastapi_user -d healthcare -f sql/functions/create_appointment_function.sql
```

```bash
psql -U fastapi_user -d healthcare -f sql/functions/get_patient_details.sql
```

```bash
psql -U fastapi_user -d healthcare -f sql/functions/get_doctors_by_specialist.sql
```

### 2. 🔧 Backend Configuration

#### Setup Virtual Environment
```bash
cd backend
```

```bash
python -m venv venv
```

**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

#### Install Dependencies
```bash
pip install -r requirements.txt
```

#### Environment Configuration
Create `.env` file in the `backend/` directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=fastapi_user
DB_PASSWORD=your_secure_password
DB_NAME=healthcare

# CORS Configuration
FRONTEND_ORIGIN=http://localhost:5173

# AI API Keys
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# 60db voice provider (key stays server-side; proxied via /tts and /stt)
SIXTYDB_API_KEY=your_60db_api_key_here
# Optional TTS: SIXTYDB_VOICE_ID, SIXTYDB_OUTPUT_FORMAT (mp3|wav|ogg|flac), SIXTYDB_BASE_URL
# Optional STT: SIXTYDB_STT_LANGUAGE (default "auto", or an ISO 639-1 code like "en")
```

#### Start Backend Server
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. 🎨 Frontend Setup

#### Install Dependencies
```bash
npm install
```

#### Environment Configuration
Create `.env.local` file in the root directory:

```env
# API Configuration
VITE_BACKEND_URL=http://localhost:8000
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Payment Configuration
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id_here

# TTS provider: "sixtydb" (default, via backend /tts proxy) or "browser" (Web Speech API)
VITE_TTS_PROVIDER=sixtydb

# STT provider: "browser" (default, real-time Web Speech API) or "sixtydb" (60db via /stt)
VITE_STT_PROVIDER=browser
```

> **Voice output (TTS):** The assistant's spoken replies go through a pluggable
> provider layer in `src/tts/`. By default it uses **60db** (synthesized by the
> backend `/tts` proxy so the API key never reaches the browser). Set
> `VITE_TTS_PROVIDER=browser` to fall back to the built-in Web Speech API, which
> needs no key.
>
> **Voice input (STT):** Speech recognition is also pluggable, in `src/stt/`. It
> defaults to the browser **Web Speech API** (real-time, no key). Set
> `VITE_STT_PROVIDER=sixtydb` to instead transcribe with **60db**: the mic is
> segmented into utterances (energy-based VAD) and each clip is sent to the
> backend `/stt` proxy, which holds the API key. The browser path remains the
> default because it streams in real time and needs no recording round-trip.

#### Start Development Server
```bash
npm run dev
```

### 4. 💳 Payment Setup (Optional)

1. Create a [Razorpay account](https://razorpay.com/)
2. Navigate to API Keys section in dashboard
3. Copy the Key ID and Key Secret
4. Update the payment configuration in `frontend/components/Recommendation.jsx`

---

## 🔑 API Keys Setup

### OpenAI API Key
1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Create an account and navigate to API Keys
3. Generate a new secret key
4. Add to backend `.env` file

### Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/)
2. Create a new project or select existing
3. Generate API key
4. Add to both backend `.env` and frontend `.env.local`

### Razorpay Configuration
1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Switch to Test Mode for development
3. Copy API keys from Settings > API Keys
4. Configure in frontend environment

---

## 🏃‍♂️ Running the Application

1. **Start PostgreSQL service**
2. **Launch Backend**: `uvicorn main:app --reload` (from `backend/` directory)
3. **Launch Frontend**: `npm run dev` (from root directory)
4. **Access Application**: Navigate to `http://localhost:5173`

---

## 🧪 Testing

### Backend API Testing
```bash
curl http://localhost:8000/health
```

### Database Connection Testing
```bash
python -c "from backend.db.connection import get_db_connection; print('DB Connected!' if get_db_connection() else 'DB Connection Failed!')"
```

---

## 🚀 Deployment

### Backend Deployment
- Configure production database credentials
- Set up environment variables on hosting platform
- Deploy using platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
- Build production bundle: `npm run build`
- Deploy to Vercel, Netlify, or similar platforms
- Update CORS settings in backend for production domain

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check existing documentation and FAQs
- Review the troubleshooting section below

---

## 🔧 Troubleshooting

### Common Issues

**Database Connection Error**
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database and user exist

**Voice Recognition Not Working**
- Use HTTPS or localhost only
- Check browser microphone permissions
- Verify Web Speech API support

**API Key Errors**
- Validate API keys are correctly set
- Check for trailing spaces or quotes
- Verify API key permissions and quotas

---

## 🔮 Future Enhancements

- [ ] Multi-language support
- [ ] Mobile application development
- [ ] Advanced AI model integration
- [ ] Telemedicine video consultation
- [ ] Electronic health records integration
- [ ] Real-time chat support
- [ ] Advanced analytics dashboard

---

**Built with ❤️ for better healthcare accessibility**

# SmartCRM AI 🚀

A production-ready AI-powered CRM SaaS platform built with Next.js 15, Node.js, MongoDB, and OpenAI.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional — falls back to rule-based AI)

---

## Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and credentials
npm install
npm run seed       # Seed demo data
npm run dev        # Start on http://localhost:5000
```

**Demo credentials after seeding:**
- Admin: `admin@demo.com` / `password123`
- Manager: `manager@demo.com` / `password123`
- Sales Rep: `rep@demo.com` / `password123`

---

## Frontend Setup

```bash
cd frontend
# Edit .env.local if backend URL is different
npm install
npm run dev        # Start on http://localhost:3000
```

---

## Environment Variables

### Backend (`backend/.env`)
```
MONGODB_URI=mongodb://localhost:27017/smartcrm
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key
OPENAI_API_KEY=sk-...          # Optional
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your@email.com
EMAIL_PASS=your-app-password
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## Architecture

```
SmartCRM AI
├── backend/                    # Express.js + TypeScript API
│   └── src/
│       ├── config/             # DB connection, constants
│       ├── controllers/        # Route handlers
│       ├── middleware/         # Auth, error, upload
│       ├── models/             # Mongoose schemas
│       ├── routes/             # API routes
│       ├── services/           # AI, email, token services
│       └── server.ts           # Entry point + Socket.IO
│
└── frontend/                   # Next.js 15 App Router
    ├── app/
    │   ├── (auth)/             # Login, register, forgot-password
    │   └── (dashboard)/        # All CRM pages
    ├── components/
    │   ├── layout/             # Sidebar, Header, DashboardLayout
    │   ├── leads/              # Lead/Customer/Task form dialogs
    │   ├── pipeline/           # Deal form dialog
    │   ├── shared/             # StatCard, FilterBar, Pagination...
    │   └── ui/                 # shadcn components
    ├── lib/                    # API client, utils, queries
    ├── stores/                 # Zustand (auth, UI)
    └── types/                  # TypeScript interfaces
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register + create org |
| POST | `/api/auth/login` | Login with optional 2FA |
| POST | `/api/auth/refresh-token` | Refresh access token |
| GET | `/api/leads` | List leads (paginated, filtered) |
| POST | `/api/leads` | Create lead (auto-scored) |
| POST | `/api/leads/import` | Import from CSV |
| GET | `/api/deals` | Kanban pipeline data |
| PUT | `/api/deals/:id` | Move deal stage |
| GET | `/api/analytics/dashboard` | Dashboard KPIs + charts |
| POST | `/api/ai/email` | Generate email with AI |
| POST | `/api/ai/meeting-summary` | Summarize meeting transcript |
| POST | `/api/ai/sentiment` | Analyze customer sentiment |
| GET | `/api/notifications` | User notifications |

---

## Features

- ✅ JWT + Refresh Token auth with 2FA
- ✅ RBAC (Super Admin, Org Admin, Sales Manager, Sales Rep)
- ✅ Lead management with AI scoring
- ✅ Customer 360° view with timeline
- ✅ Kanban pipeline with drag-and-drop
- ✅ Activity timeline
- ✅ Task management with priorities
- ✅ Analytics dashboard with Recharts
- ✅ AI email generator, meeting summarizer, sentiment analysis
- ✅ Team management & invitations
- ✅ Real-time notifications (Socket.IO)
- ✅ CSV import for leads
- ✅ Dark/light mode
- ✅ Responsive design

## Deployment

**Frontend → Vercel**
```bash
cd frontend && vercel --prod
```

**Backend → Railway / Render**
Set all environment variables in the platform dashboard.

**Database → MongoDB Atlas**
Replace `MONGODB_URI` with your Atlas connection string.

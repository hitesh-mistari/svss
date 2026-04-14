# Curator — Premium Dating Application 🖤

A full-stack dating application with a **React Native (Expo)** frontend and a **Node.js + Express** backend, powered by **Supabase (PostgreSQL)**.

---

## 📁 Project Architecture

```
matrimony-app/
├── frontend/               # React Native (Expo Router)
│   ├── app/                # File-based routing (tabs, auth, settings, chat, user)
│   ├── assets/             # Images, icons, fonts
│   ├── components/         # Reusable UI components
│   ├── constants/          # Colors, theme tokens
│   ├── lib/                # Supabase client
│   ├── hooks/              # Custom React hooks
│   ├── app.json            # Expo config
│   ├── package.json        # Frontend dependencies
│   └── .env                # Frontend env vars (git-ignored)
│
├── backend/                # Node.js + Express API
│   ├── src/
│   │   ├── controllers/    # Auth, User, Match, Chat logic
│   │   ├── routes/         # Express route definitions
│   │   ├── models/         # DB schema references
│   │   ├── middleware/     # JWT auth middleware
│   │   ├── config/         # Supabase DB connection
│   │   ├── services/       # Business logic (matching)
│   │   ├── utils/          # Validators, sanitizers
│   │   └── app.js          # Express app setup
│   ├── server.js           # Server entry point
│   ├── package.json        # Backend dependencies
│   └── .env                # Backend env vars (git-ignored)
│
├── database/
│   └── schema.sql          # PostgreSQL schema (deployed in Supabase)
│
└── README.md               # This file
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **npm** v9+
- **Expo CLI** (`npx expo`)
- A **Supabase** project with the schema deployed

### 1. Backend Setup
```bash
cd backend
npm install

# Create .env with your keys:
# PORT=5000
# SUPABASE_URL=your_supabase_url
# SUPABASE_SERVICE_KEY=your_service_role_key
# JWT_SECRET=your_jwt_secret

npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install

# Create .env with your keys:
# EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
# EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

npm start
```

---

## 🔌 API Endpoints

| Method | Endpoint                        | Auth | Description             |
|--------|---------------------------------|------|-------------------------|
| POST   | `/api/auth/signup`              | ❌   | Register new user       |
| POST   | `/api/auth/login`               | ❌   | Login with credentials  |
| GET    | `/api/auth/me`                  | ✅   | Get current user        |
| GET    | `/api/users/profiles`           | ✅   | List all profiles       |
| GET    | `/api/users/profile/:userId`    | ✅   | Get single profile      |
| PUT    | `/api/users/profile`            | ✅   | Update own profile      |
| GET    | `/api/users/settings`           | ✅   | Get own settings        |
| PUT    | `/api/users/settings`           | ✅   | Update own settings     |
| POST   | `/api/matches/swipe`            | ✅   | Record a swipe          |
| GET    | `/api/matches`                  | ✅   | Get mutual matches      |
| GET    | `/api/matches/feed`             | ✅   | Get unswiped profiles   |
| GET    | `/api/chats`                    | ✅   | List chat threads       |
| POST   | `/api/chats`                    | ✅   | Create new chat         |
| GET    | `/api/chats/:chatId/messages`   | ✅   | Get chat messages       |
| POST   | `/api/chats/:chatId/messages`   | ✅   | Send a message          |

---

## 🛠️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React Native, Expo Router, TypeScript |
| Backend    | Node.js, Express.js               |
| Database   | PostgreSQL (via Supabase)         |
| Auth       | Supabase Auth + JWT               |
| Storage    | Supabase Storage                  |

---

## 🔒 Security

- API keys are stored in `.env` files (git-ignored)
- JWT tokens are used for backend auth
- Row Level Security (RLS) enabled on all Supabase tables
- CORS configured for authorized origins only
# svss

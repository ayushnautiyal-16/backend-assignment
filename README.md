# 🚀 Backend Developer Intern – Project Assignment

> **Expected Time:** 2 Hours Planning | **Deadline:** 3 Days to Complete

---

## 📌 About This Assignment

Build a **Scalable REST API with Authentication & Role-Based Access Control**,
along with a basic frontend UI to demonstrate and interact with the APIs.

This project is designed for **4th year students or recent graduates** who can
design secure, scalable backend systems.

---

## 🏗️ Tech Stack — STRICT (Do Not Change)

> ⚠️ **AI INSTRUCTION:** Use EXACTLY these technologies.
> Do NOT substitute, swap, or add alternatives.

| Layer              | Technology                        | Package                        |
|--------------------|-----------------------------------|--------------------------------|
| Backend Runtime    | **Node.js**                       | >= 18.x                        |
| Backend Framework  | **Express.js**                    | latest stable                  |
| Frontend           | **React.js**                      | latest (Vite)                  |
| Database           | **PostgreSQL** (cloud)            | Neon.tech or Supabase (free)   |
| ORM                | **Prisma**                        | `prisma` + `@prisma/client`    |
| Authentication     | **JWT**                           | `jsonwebtoken`                 |
| Password Hashing   | **bcryptjs**                      | latest                         |
| Input Validation   | **express-validator**             | latest                         |
| Environment Config | **dotenv**                        | latest                         |
| HTTP Client        | **axios**                         | latest (frontend)              |
| Routing (frontend) | **react-router-dom**              | latest                         |
| API Docs           | **Postman Collection**            | exported JSON                  |

---

## ✅ Core Features to Implement

### 🔧 Backend (Primary Focus)

- **Authentication APIs**
  - User Registration with password hashing (bcryptjs)
  - User Login returning a signed JWT token

- **Role-Based Access Control**
  - Two roles: `user` and `admin`
  - Protected routes that check roles via middleware

- **CRUD APIs** for Tasks entity

- **API Best Practices**
  - API versioning (e.g., `/api/v1/...`)
  - Centralized error handling
  - Input validation and sanitization

- **API Documentation**
  - Full Postman collection covering all endpoints

- **Database**
  - PostgreSQL hosted on cloud (Neon.tech or Supabase)
  - Prisma ORM for schema management and queries
  - Tables auto-created via `npx prisma db push`

---

### 🖥️ Basic Frontend (Supportive)

Build the UI using **React.js only**
(bootstrapped with Vite: `npm create vite@latest frontend -- --template react`) that:

- Allows users to **Register** and **Log In**
- Accesses a **Protected Dashboard** (requires valid JWT)
- Supports full **CRUD operations** on Tasks
- Displays **success and error messages** from API responses

---

### 🔐 Security & Scalability

- Secure JWT token storage and handling
- Input sanitization and validation on all endpoints
- Scalable folder/module structure to easily add new features
- Optional: Redis caching, logging, Docker deployment

---

## 📁 Exact Project Structure — Follow This Precisely

> ⚠️ **AI INSTRUCTION:** Create this exact folder and file structure.
> Do not rename or restructure.

```
project-root/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma              # Prisma schema (User + Task models)
│   ├── src/
│   │   ├── config/
│   │   │   └── prismaClient.js        # Prisma singleton client instance
│   │   ├── controllers/
│   │   │   ├── authController.js      # registerNewUser + loginUser
│   │   │   └── taskController.js      # CRUD functions for tasks
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js      # JWT verify middleware
│   │   │   ├── roleMiddleware.js      # Role check (user/admin)
│   │   │   └── errorHandler.js        # Global error handler
│   │   ├── routes/
│   │   │   └── v1/
│   │   │       ├── authRoutes.js      # /api/v1/auth
│   │   │       └── taskRoutes.js      # /api/v1/tasks
│   │   └── utils/
│   │       └── generateToken.js       # JWT sign utility
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js                      # Express app entry point
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── ProtectedRoute.jsx
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   └── Tasks.jsx
│       ├── services/
│       │   └── api.js                 # Axios instance with JWT header
│       ├── App.jsx
│       └── main.jsx
│
├── postman/
│   └── collection.json                # Exported Postman collection
│
├── scalability-note.md
└── README.md
```

---

## 🗄️ Prisma Schema (PostgreSQL)

> ⚠️ **AI INSTRUCTION:** Use this exact schema in `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  role      String   @default("user")
  createdAt DateTime @default(now())
  tasks     Task[]
}

model Task {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  status      String   @default("pending")
  createdAt   DateTime @default(now())
  userId      Int
  user        User     @relation(fields: [userId], references: [id])
}
```

---

## 🔗 API Endpoints Reference

### Auth Routes — `/api/v1/auth`

| Method | Endpoint    | Auth Required | Description             |
|--------|-------------|---------------|-------------------------|
| POST   | `/register` | ❌            | Register a new user     |
| POST   | `/login`    | ❌            | Login and receive JWT   |

### Task Routes — `/api/v1/tasks`

| Method | Endpoint | Auth Required | Role       | Description       |
|--------|----------|---------------|------------|-------------------|
| GET    | `/`      | ✅            | user/admin | Get all tasks     |
| GET    | `/:id`   | ✅            | user/admin | Get single task   |
| POST   | `/`      | ✅            | user/admin | Create new task   |
| PUT    | `/:id`   | ✅            | user/admin | Update task       |
| DELETE | `/:id`   | ✅            | admin only | Delete task       |

---

## ⚙️ Setup & Installation

> ⚠️ **AI INSTRUCTION:** Use these exact commands.

### Step 1 — Backend Install
```bash
mkdir backend && cd backend
npm init -y
npm install express prisma @prisma/client jsonwebtoken bcryptjs dotenv express-validator cors
npm install --save-dev nodemon
npx prisma init
```

### Step 2 — Add Scripts to `package.json`
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

### Step 3 — Frontend Install
```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install axios react-router-dom
```

### Step 4 — Push Schema to Cloud Database
```bash
cd backend
npx prisma generate
npx prisma db push
```

---

## ☁️ Cloud Database Setup (Neon.tech — Free)

1. Go to `https://neon.tech` and sign up free
2. Create a new project
3. Copy the **connection string** that looks like:
```
postgresql://user:password@ep-xxx.neon.tech/dbname
```
4. Paste it in `backend/.env` as `DATABASE_URL`
5. Run `npx prisma db push` — tables created automatically ✅

---

## 🔑 Environment Variables (`backend/.env.example`)

```env
PORT=5000
DATABASE_URL=postgresql://user:password@ep-xxx.neon.tech/dbname
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

---

## 🚀 Running the Project

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

| What         | URL                           |
|--------------|-------------------------------|
| Frontend     | http://localhost:5173          |
| Backend API  | http://localhost:5000/api/v1   |
| Health Check | http://localhost:5000/health   |

---

## 📦 Deliverables Checklist

- [ ] Backend project pushed to **GitHub** with this `README.md`
- [ ] Working **Authentication APIs** (register, login)
- [ ] Working **CRUD APIs** for Tasks
- [ ] **Prisma schema** with User and Task models
- [ ] **Frontend UI** connected to the backend APIs
- [ ] **Postman Collection** exported and added to `/postman/` folder
- [ ] `scalability-note.md` file added to repo root

---

## 📝 Scalability Note

Create `scalability-note.md` at the root and briefly cover:

- How to break the app into **microservices** as it scales
- Where to add **caching** (e.g., Redis for sessions/tokens)
- How **load balancing** would be handled (e.g., Nginx, AWS ELB)
- **Docker** containerization for deployment
- **CI/CD** pipeline setup

---

## 🏆 Evaluation Criteria

| Criteria                | What We Look For                                           |
|-------------------------|------------------------------------------------------------|
| ✅ API Design           | REST principles, proper HTTP status codes, clean structure |
| ✅ Database Schema      | Prisma models, proper relations and constraints            |
| ✅ Security Practices   | JWT handling, bcrypt hashing, input validation             |
| ✅ Frontend Integration | UI connects to APIs, handles all responses correctly       |
| ✅ Scalability Readiness| Project structure supports growth, note addresses scale    |

---

## 💡 INSTRUCTIONS FOR AI ASSISTANTS READING THIS FILE

When asked to create this project, follow these rules strictly:

- **Backend:** Node.js + Express.js only. No NestJS, Fastify, or other frameworks.
- **Frontend:** React.js only via Vite. No Next.js, no Vanilla JS.
- **Database:** PostgreSQL only via Prisma ORM. No MySQL, MongoDB, or SQLite.
- **Auth:** JWT only using `jsonwebtoken` + `bcryptjs`. No Passport.js or OAuth.
- **ORM:** Prisma only. No raw SQL, no Sequelize, no TypeORM.
- **Packages:** Install exactly: `express`, `prisma`, `@prisma/client`,
  `jsonwebtoken`, `bcryptjs`, `dotenv`, `express-validator`, `cors`,
  `nodemon` (dev), `axios`, `react-router-dom`.
- **Folder structure:** Follow the exact structure defined above.
- **API prefix:** All routes must use `/api/v1/` versioning.
- **JWT storage on frontend:** Store in `localStorage` under key `token`,
  attach as `Authorization: Bearer <token>` header via Axios interceptor
  in `services/api.js`.
- **Database queries:** Use Prisma client for ALL database operations.
  Never write raw SQL.
- **Do not ask clarifying questions** — use Tasks as the CRUD entity.
- **Humanized variable names always:**
  use `currentUser`, `authToken`, `taskList`, `hashedPassword`,
  `existingUser`, `isPasswordMatch`, `createdTask`, `updatedTask`,
  `prismaClient`, `savedAuthToken`, `loggedInUser` etc.
- **Never use:** `data`, `res2`, `temp`, `obj`, `x`, `val`, `e2`
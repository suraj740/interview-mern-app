# TaskFlow Pro: High-Performance Enterprise Task Management System

TaskFlow Pro is a production-ready, SaaS-grade Task and Project Management application built using modern architectural design patterns and a highly responsive, glassmorphism dark-mode UI.

---

## 🏗️ Architectural Decisions & Best Practices

1. **Frontend (React 19 + Vite + TypeScript + Tailwind v4):**
   - **TanStack Query (React Query):** Manages all server state. It minimizes network requests through smart caching (`staleTime`), automatically pre-fetches data, and keeps UI components strictly synchronized with the database without bloating local component state.
   - **React Hook Form & Zod:** Optimized form handling that avoids unnecessary re-renders. Input fields are client-validated against schemas before sending requests.
   - **Dynamic UI:** A dark-space themed design utilizing CSS Backdrop filters (`backdrop-blur`), fluid hover transformations, tailored glass input forms, and custom styled scrollbars.

2. **Backend (Node.js + Express.js + Layered Architecture):**
   - **Separation of Concerns:** Employs a strict layered flow: `Routes` ➔ `Controllers` ➔ `Services` ➔ `Repositories (DAL)`. This encapsulates database structures, simplifies unit testing, and decouples the HTTP transport layer from core business rules.
   - **Security Pipelines:** Integrates `Helmet` to secure response headers, standard input sanitizations, CORS limitations, and Express rate-limit configurations to secure resources against brute force requests.
   - **JWT Authentication & RBAC:** Session validation utilizes access tokens (15 mins) and refresh tokens (7 days) stored in secure HTTP-only cookies, safeguarding them against XSS and CSRF attacks. Role-Based Access Control (`ADMIN` vs. `MEMBER`) limits actions like deleting/creating projects to administrators.

3. **Database (PostgreSQL + Prisma ORM):**
   - **Index Optimizations:** The database schemas are indexed on frequently queried columns (`isArchived`, `status`, `priority`, `projectId`, `dueDate`) to optimize lookup queries at massive scale.
   - **Soft Delete:** Tasks support soft deletes (`isArchived` flag) rather than destructive deletions, facilitating audit retention and data recovery.
   - **Audit Logs:** Every high-impact event (`USER_LOGIN`, `TASK_CREATED`, `PROJECT_DELETION`) generates an audit log linked to the corresponding user, satisfying standard compliance requirements.

4. **Real-time Synchronizations (WebSockets):**
   - Integrates **Socket.io** to synchronize tasks and projects between active collaborators instantly without requiring manual refreshes.

---

## 🛠️ Getting Started (Local Development)

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL & Redis running locally (or via Docker)

### Setup & Installation

1. **Database Setup:**
   Make sure you have PostgreSQL running and update the `DATABASE_URL` inside `backend/.env`.

2. **Install Dependencies:**
   ```bash
   # Install Backend Dependencies
   cd backend
   npm install

   # Install Frontend Dependencies
   cd ../frontend
   npm install
   ```

3. **Database Migrations & Seed:**
   ```bash
   cd ../backend
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

4. **Launch Local Servers:**
   ```bash
   # Launch Backend (Port 5000)
   cd backend
   npm run dev

   # Launch Frontend (Port 3000)
   cd ../frontend
   npm run dev
   ```

---

## 🐳 Docker Deployment (Production-Ready)

You can launch the entire ecosystem (React + Nginx, Express, PostgreSQL, and Redis) with a single command:

```bash
docker-compose up --build -d
```

### Accessing the Stack
- **Frontend App:** `http://localhost:3000`
- **Backend API:** `http://localhost:5005/api/v1`
- **API Health Check:** `http://localhost:5005/health`

### Pre-seeded Accounts
- **Administrator:**
  - Email: `admin@taskflow.com`
  - Password: `Password123!`
- **Member:**
  - Email: `member@taskflow.com`
  - Password: `Password123!`

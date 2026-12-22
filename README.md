# Joineazy - Student, Group & Assignment Management System

**Task 1 - Full Stack Intern | Joineazy**
**By: Trupti Ramteke**

A role-based full-stack web app where students form groups, manage assignments and confirm submissions, while professors manage assignments and track group progress.

## 🔗 Links
- **Live Platform:** https://joineazy-git-main-trupti-saroj-ramtekes-projects.vercel.app/
- **Backend API:** https://joineazy-backend-46b1.onrender.com
- **GitHub Repo:** https://github.com/ramteketrupti2604-creator/joineazy
- **Demo Video:** https://drive.google.com/file/d/16Sgd39wcFYjy8h_vU0nlAWydlkasYny9/view?usp=sharing

## ✨ Features

### Student Role
- Register and Login
- Create new group and invite/add members (via email)
- Join group by ID
- View all assignments posted by professors
- Access OneDrive submission link for each assignment
- Confirm submission via two-step verification ("Yes, I have submitted" -> Confirm)
- Track group's progress visually using progress bars / completion badges

### Admin / Professor Role
- Create, edit and view assignments (title, description, due date, OneDrive link)
- Assign work to all students or specific groups
- Track group-wise and student-wise submission confirmations
- View analytics on submission completion and group performance

## 🛠️ Tech Stack
- **Frontend:** React.js + Tailwind CSS, HTML
- **Backend:** Node.js + Express.js
- **Auth:** JWT-based (Student / Admin roles)
- **Database:** JSON file storage (db.json) - easily replaceable with PostgreSQL
- **Deployment:** Frontend on Vercel, Backend on Render
- **Security:** bcryptjs for password hashing

## 🚀 Setup & Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# Runs on http://localhost:5000

### Frontend
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173

### Environment Variables
Frontend `.env`:
VITE_API_URL=https://joineazy-backend-46b1.onrender.com
Demo Admin Login:
Email: admin@joineazy.com
Password: admin123

## 📡 API Endpoint Details
Method | Endpoint | Role | Description
POST | /api/auth/register | All | Register new user
POST | /api/auth/login | All | Login user
GET | /api/groups | Auth | Get all groups
POST | /api/groups | Auth | Create new group
POST | /api/groups/:id/join | Auth | Join group by ID
GET | /api/assignments | Auth | Get all assignments
POST | /api/assignments | Admin | Create assignment
PUT | /api/assignments/:id | Admin | Edit assignment
GET | /api/submissions | Auth | Get all submissions
POST | /api/submissions | Auth | Step 1 - Mark as submitted (pending)
PUT | /api/submissions/confirm | Auth | Step 2 - Confirm submission
GET | /api/analytics | Admin | Analytics - students, groups, confirmed, pending

## 🗄️ Database Schema & Relationships (ER Diagram)
Users (id, name, email, password_hash, role)
  | 1 --- * Groups (id, name, created_by, members[])
  | 1 --- * Assignments (id, title, description, due_date, onedrive_link, assigned_to, group_id, created_by)
  | 1 --- * Submissions (id, assignment_id, group_id, user_id, user_name, status, confirmed_at)

Relationships:
- One User can create Many Groups
- One User can create Many Assignments (Admin)
- One Assignment can have Many Submissions
- One Group can have Many Submissions
- Submission status: pending -> confirmed (two-step verification)

## 🏗️ Architecture Overview (Frontend + Backend + DB Flow)
User (Browser / Mobile)
   ↓
Frontend (React + Tailwind on Vercel)
   ↓ REST API + JWT Token
Backend (Node + Express on Render)
   ↓
Database (db.json / PostgreSQL)

Flow:
1. User registers / logins -> Backend returns JWT token
2. Token saved in localStorage, sent in Authorization header
3. Frontend fetches Groups, Assignments, Submissions via API
4. Student submits -> status = pending -> confirms -> status = confirmed
5. Admin sees analytics and group-wise progress on Dashboard

## 🎨 Key Design & Deployment Decisions
- *Two-step confirmation* to avoid fake submissions by mistake.
- *JWT Auth* for secure role-based access (Student vs Admin).
- *Progress Bar + Badge* for easy visual tracking on Dashboard.
- *Mobile-first responsive design* - Navbar and tabs work on mobile.
- *Render PORT fix* - Used `process.env.PORT` for Render deployment.
- *Separate folders* - `frontend/` and `backend/` for clean modular code.

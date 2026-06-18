# ComplaintPro — Online Complaint Registration & Management System

A full-stack, production-ready complaint management platform built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js).

---

## ✨ Features

- **JWT Authentication** — Secure login, registration, and session management
- **Role-Based Access Control** — Three roles: User, Agent, Admin
- **Complaint Submission** — Multi-step form with drag-and-drop file uploads
- **Auto-Generated IDs** — Complaint IDs like `CMP-2024-XXXXXX`
- **Intelligent Routing** — Auto-assigns agents based on category & workload
- **Status Tracking** — Full status history timeline
- **Comment Threads** — Real-time messaging between users and agents
- **Internal Notes** — Agent-only private notes on complaints
- **Admin Dashboard** — Analytics charts, user management, complaint management
- **Agent Dashboard** — Assigned complaints with priority highlights
- **Notification System** — Real-time notifications with 30-second polling
- **Dark Glassmorphism UI** — Premium, responsive design

---

## 🛠️ Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18, Vite, React Router v6 |
| Styling   | Custom CSS (glassmorphism design system) |
| Charts    | Recharts |
| Icons     | Lucide React |
| Backend   | Node.js, Express.js |
| Database  | MongoDB with Mongoose |
| Auth      | JWT (jsonwebtoken), bcryptjs |
| Uploads   | Multer |
| Toasts    | React Hot Toast |

---

## 📁 Project Structure

```
online_complaint/
├── backend/           # Express.js API
│   ├── config/        # MongoDB connection
│   ├── controllers/   # Business logic
│   ├── middleware/    # Auth, roles, errors
│   ├── models/        # Mongoose schemas
│   ├── routes/        # API routes
│   ├── uploads/       # File storage
│   ├── utils/         # Helpers & seed data
│   └── server.js      # Entry point
│
└── frontend/          # React app
    └── src/
        ├── api/       # Axios instance
        ├── components/# Reusable components
        ├── context/   # Auth & notification context
        ├── pages/     # Page components
        └── utils/     # Helper functions
```

---

## 🚀 Quick Start & Deployment

> [!TIP]
> For production deployment instructions (Vercel, Netlify, Render, Railway, and MongoDB Atlas), please read the comprehensive [Deployment Guide](DEPLOYMENT.md).

### Prerequisites
- **Node.js** v18+ — [Download](https://nodejs.org)
- **MongoDB** — [Download Community Edition](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://cloud.mongodb.com)

### 1. Clone / Open the project

```bash
cd online_complaint
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` if needed (MongoDB URI, JWT secret):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/complaint_system
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Start MongoDB

Make sure MongoDB is running locally:
```bash
# Windows
mongod
# or start the MongoDB service
```

### 5. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 1 Admin + 4 Agents + 5 Users
- 15 sample complaints across all categories/statuses
- Sample comments

### 6. Start the Servers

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

Open [http://localhost:5173](http://localhost:5173)

---

## 🔑 Demo Credentials

| Role  | Email                      | Password   |
|-------|----------------------------|------------|
| Admin | admin@complaintpro.com     | Admin@123  |
| Agent | sarah@complaintpro.com     | Agent@123  |
| Agent | james@complaintpro.com     | Agent@123  |
| User  | alice@example.com          | User@123   |
| User  | bob@example.com            | User@123   |

> 💡 Use the **"Demo Admin/Agent/User"** buttons on the login page to auto-fill credentials!

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint            | Description       |
|--------|---------------------|-------------------|
| POST   | /api/auth/register  | Register new user |
| POST   | /api/auth/login     | Login             |
| GET    | /api/auth/me        | Get current user  |
| PUT    | /api/auth/profile   | Update profile    |

### Complaints
| Method | Endpoint                      | Access      |
|--------|-------------------------------|-------------|
| GET    | /api/complaints               | All roles   |
| POST   | /api/complaints               | User        |
| GET    | /api/complaints/stats         | Admin/Agent |
| GET    | /api/complaints/:id           | All roles   |
| PUT    | /api/complaints/:id           | Admin/Agent |
| DELETE | /api/complaints/:id           | Admin       |
| PUT    | /api/complaints/:id/status    | Admin/Agent |
| PUT    | /api/complaints/:id/assign    | Admin       |
| GET    | /api/complaints/:id/comments  | All roles   |
| POST   | /api/complaints/:id/comments  | All roles   |

### Users (Admin only)
| Method | Endpoint      | Description    |
|--------|---------------|----------------|
| GET    | /api/users    | List all users |
| GET    | /api/users/agents | List agents |
| PUT    | /api/users/:id | Update user   |
| DELETE | /api/users/:id | Delete user   |

### Notifications
| Method | Endpoint                       | Description       |
|--------|--------------------------------|-------------------|
| GET    | /api/notifications             | Get notifications |
| PUT    | /api/notifications/read-all    | Mark all read     |
| PUT    | /api/notifications/:id/read   | Mark one read     |

---

## 🔒 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/complaint_system
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📊 Roles & Permissions

| Feature                    | User | Agent | Admin |
|----------------------------|------|-------|-------|
| Submit complaint           | ✅   | ❌    | ❌    |
| View own complaints        | ✅   | ❌    | ✅    |
| View assigned complaints   | ❌   | ✅    | ✅    |
| Add comments               | ✅   | ✅    | ✅    |
| Add internal notes         | ❌   | ✅    | ✅    |
| Update complaint status    | ❌   | ✅    | ✅    |
| Assign complaints to agent | ❌   | ❌    | ✅    |
| Delete complaints          | ❌   | ❌    | ✅    |
| Manage users               | ❌   | ❌    | ✅    |
| View analytics             | ❌   | ✅    | ✅    |

---

## 🎨 Design System

- **Background:** `#070711` with subtle gradient orbs
- **Cards:** Glassmorphism with `backdrop-filter: blur(20px)`
- **Accent:** Indigo-Purple gradient (`#6366f1` → `#8b5cf6`)
- **Typography:** Inter font from Google Fonts
- **Icons:** Lucide React
- **Charts:** Recharts (PieChart + BarChart)

---

## 🐛 Troubleshooting

**MongoDB not connecting:**
- Ensure MongoDB service is running (`mongod` or Windows Services)
- Check `MONGO_URI` in `.env`

**Port conflicts:**
- Backend default: `5000` — change `PORT` in `.env`
- Frontend default: `5173` — change in `vite.config.js`

**CORS errors:**
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL

**File upload issues:**
- Ensure `backend/uploads/` directory exists (it's created automatically)

---

## 📝 License

MIT — Free to use for educational and commercial purposes.

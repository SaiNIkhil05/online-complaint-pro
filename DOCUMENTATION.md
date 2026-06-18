# ComplaintPro — System Documentation

Welcome to the comprehensive technical documentation for **ComplaintPro**, a production-ready Full Stack Online Complaint Registration and Management System built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js).

---

## 1. System Architecture

The application follows a client-server architecture model with a clear separation of concerns between the frontend React application and the backend Express/Node REST API.

```mermaid
graph TD
    subgraph Frontend [React SPA - Port 5173]
        UI[Custom CSS UI Components]
        State[Auth / Notification Contexts]
        Axios[Axios Interceptors]
    end

    subgraph Backend [Express API - Port 5000]
        Server[server.js / Express App]
        Routes[API Router Layer]
        AuthMD[Auth & Role Middlewares]
        Controllers[Controllers Logic Layer]
        Models[Mongoose Schemas]
    end

    subgraph Database [MongoDB Atlas]
        DB[(Collections)]
    end

    UI <--> State
    State <--> Axios
    Axios <-->|HTTPS / JWT | Server
    Server <--> Routes
    Routes <--> AuthMD
    AuthMD <--> Controllers
    Controllers <--> Models
    Models <--> DB
```

### Key Architectural Patterns
* **Stateless Authentication**: Session management is entirely token-based using JSON Web Tokens (JWT). The token is returned on successful login and stored in `localStorage` in the browser. It is appended to the `Authorization: Bearer <token>` header for all protected API calls.
* **Intelligent Auto-Routing**: When a user registers a complaint, the system tries to automatically assign it to an appropriate agent (who are seeded as active users in the system) based on category specialization and current active workload (least-assigned first). If no match is found, the complaint remains unassigned for the Admin to review.
* **Polling-based Notification Loop**: A clean and efficient notification loop checks the database every 30 seconds for unread notifications related to the logged-in user, updating the UI badge dynamically.

---

## 2. Database Schema (Mongoose Models)

MongoDB stores data in four collections: `users`, `complaints`, `comments`, and `notifications`.

### User Model (`backend/models/User.js`)
Stores account credentials, profile details, and role metadata.
* `name` (String, required): Full name.
* `email` (String, required, unique): Account email address.
* `password` (String, required, select: false): Hashed password using `bcryptjs`.
* `phone` (String): Optional phone number.
* `role` (String, enum: `['user', 'agent', 'admin']`, default: `'user'`): User permissions level.
* `department` (String, default: `'All'`): Department specialization (used for category-based auto-routing).
* `isActive` (Boolean, default: `true`): Deactivation flag.
* `complaintsAssigned` (Number, default: `0`): Workload counter.
* `lastLogin` (Date): Timestamp of the last login.

### Complaint Model (`backend/models/Complaint.js`)
Tracks the submitted complaint information, its status, and updates.
* `complaintId` (String, unique): Auto-generated sequential tracking ID (e.g. `CMP-2026-000001`).
* `title` (String, required): Summary of the issue.
* `description` (String, required): Detailed breakdown of the complaint.
* `category` (String, required, enum: `['Technical', 'Billing', 'Service', 'General', 'HR']`): Department classification.
* `priority` (String, required, enum: `['Low', 'Medium', 'High', 'Critical']`, default: `'Medium'`): Severity level.
* `status` (String, required, enum: `['Pending', 'Open', 'InProgress', 'Resolved', 'Closed']`, default: `'Pending'`): Current resolution stage.
* `submittedBy` (ObjectId, ref: `'User'`, required): Creator of the complaint.
* `assignedTo` (ObjectId, ref: `'User'`): Assigned agent.
* `attachments` (Array of objects): Stores path, filename, originalName, mimetype, and size of uploads.
* `tags` (Array of strings): Keywords/tags.
* `resolutionNote` (String): Closing message entered when resolved.
* `statusHistory` (Array of objects): Historical timeline logs containing `status`, `changedBy` (ref: `'User'`), `note`, and `timestamp`.
* `dueDate` (Date): Completion SLA target date (calculated automatically as 7 days from creation).

### Comment Model (`backend/models/Comment.js`)
Handles comment messages on complaints.
* `complaint` (ObjectId, ref: `'Complaint'`, required): Associated complaint.
* `author` (ObjectId, ref: `'User'`, required): Writer of the comment.
* `message` (String, required): Text content.
* `isInternal` (Boolean, default: `false`): Internal-only private notes.

### Notification Model (`backend/models/Notification.js`)
* `recipient` (ObjectId, ref: `'User'`, required): Target receiver.
* `type` (String, required, enum: `['complaint_submitted', 'complaint_assigned', 'status_changed', 'comment_added', 'system']`): Event type.
* `title` (String, required): Notification title.
* `message` (String, required): Notification message body.
* `complaint` (ObjectId, ref: `'Complaint'`): Associated complaint context link.
* `isRead` (Boolean, default: `false`): Read status indicator.

---

## 3. Backend REST API Endpoints

### Authentication `/api/auth`
* `POST /register`: Register a new user account.
* `POST /login`: Logs in a user, sets `lastLogin`, and returns a JWT.
* `GET /me` (Protected): Returns the profile details of the currently logged-in user.
* `PUT /profile` (Protected): Updates name, phone, or password.

### Complaints `/api/complaints`
* `GET /`: Lists all complaints. Filters based on role (users see their own, admins see all). Supports sorting, page-based pagination, status, priority, category filtering, and text searches.
* `POST /`: Submits a new complaint along with file uploads (via `multer`).
* `GET /stats` (Protected - Admin): Returns dashboard data including status distributions, priority statistics, category statistics, and recent activity.
* `GET /:id` (Protected): Retrieves detailed complaint data (with populated user metadata).
* `PUT /:id` (Protected - Admin/Agent): Updates core fields of a complaint (title, description, tags, etc.).
* `PUT /:id/status` (Protected - Admin/Agent): Updates status and appends timeline data.
* `PUT /:id/assign` (Protected - Admin): Assigns/reassigns the complaint to a specific agent.
* `DELETE /:id` (Protected - Admin): Deletes the complaint completely.

### Comments `/api/complaints/:id/comments`
* `GET /`: Retrieves public/internal comments for the complaint based on role.
* `POST /`: Appends a comment. Creates notifications for the recipient.

### Notifications `/api/notifications`
* `GET /` (Protected): Lists paginated notifications.
* `PUT /read-all` (Protected): Marks all notifications for user as read.
* `PUT /:id/read` (Protected): Marks a single notification as read.

---

## 4. Frontend Component & State Architecture

The React frontend utilizes standard React Contexts for global state management and is wrapped in clean client-side routing.

### 📁 Codebase Layout Structure
```text
frontend/src/
├── api/
│   └── axios.js            # Axios creation, VITE_API_URL loading, authorization headers, 401 handler
├── components/
│   ├── common/
│   │   ├── Badge.jsx       # Standardized status, priority, and role badges
│   │   ├── Loader.jsx      # Visually polished spinner overlay
│   │   ├── Modal.jsx       # Animated dialog box supporting ESC and backdrop dismissal
│   │   ├── Navbar.jsx      # Top header with search, breadcrumb navigation, and notification list
│   │   ├── ProtectedRoute.jsx # Authorization checks (redirects invalid sessions)
│   │   └── Sidebar.jsx     # Side nav menu containing routes based on role and user card details
│   ├── comment/
│   │   └── CommentThread.jsx # Messaging bubbles containing user messages and agent notes
│   └── complaint/
│       ├── ComplaintCard.jsx # Priority-colored border preview card
│       ├── ComplaintForm.jsx # Form containing multi-step complaint entry and file uploads
│       └── StatusTimeline.jsx # Stepper timeline displaying status history logs
├── context/
│   ├── AuthContext.jsx     # Stores user credentials and handles login/signup/logout states
│   └── NotificationContext.jsx # Handles 30-second interval notification polling
├── pages/
│   ├── auth/
│   │   ├── Login.jsx       # Premium centered single-column login page with demo role quick-fill
│   │   └── Register.jsx    # User sign-up form with password toggle inputs
│   ├── user/
│   │   ├── UserDashboard.jsx # Quick stats summary and user complaints log
│   │   ├── SubmitComplaint.jsx # Container loading the multi-step complaint submission
│   │   ├── MyComplaints.jsx # Paginated log of submitted issues
│   │   └── ComplaintView.jsx # Timeline, comment list, and attachment log view
│   ├── admin/
│   │   ├── AdminDashboard.jsx # Analytics charts (pie/bar) and system overview
│   │   ├── ManageComplaints.jsx # Administration table managing complaint assignments and status
│   │   └── ManageUsers.jsx # Grid card structure supporting user deactivation and role updates
│   └── NotFound.jsx        # 404 page
└── utils/
    └── helpers.js          # Helper functions (time formatting, category icons, status maps)
```

### Authentication State Flow
1. React mounts `main.jsx` and loads `AuthProvider`.
2. `AuthProvider` attempts to read `'user'` from `localStorage`. If found, it issues a `GET /auth/me` request to verify the token's validity.
3. If successful, user profile state is hydrated. If the token is expired or invalid, the interceptor clears `localStorage` and redirects the user to `/login`.

---

## 5. UI Design System & Styling Rules (`frontend/src/index.css`)

The interface features a custom-built, modern **Dark Glassmorphism** design system written entirely in vanilla CSS.

### Styling Variables
* **Backgrounds**: Deep space dark hues (`--bg-primary: #070711`, `--bg-secondary: #0a0a1a`, `--bg-input: #121225`).
* **Cards**: Translucent glass (`--bg-card: rgba(22, 22, 45, 0.6)`) with high blur (`backdrop-filter: blur(20px)`) and subtle borders (`border: 1px solid rgba(255, 255, 255, 0.08)`).
* **Accents**: Neon indigo-purple gradient (`#6366f1` to `#8b5cf6`).
* **Status Colors**: Pending (Amber: `#f59e0b`), Open (Blue: `#3b82f6`), In Progress (Indigo: `#6366f1`), Resolved (Green: `#10b981`), Closed (Slate: `#64748b`).

### Responsive Layout Framework
* Desktop sidebar layout has a fixed width (`260px`).
* Media queries target tablets (`768px`) and mobile screens (`480px`). Below `768px`, the sidebar slides out of view and can be toggled using a hamburger menu on the navbar, while grids stack vertically.

---

## 6. Core System Workflows

### Complaint Submission & Auto-Routing Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Submitting User
    participant Front as React Frontend
    participant Back as Express API
    participant DB as MongoDB Atlas
    actor Agent as Specialised Agent

    User->>Front: Fills details and uploads file attachments
    Front->>Back: POST /api/complaints (Multipart form)
    activate Back
    Back->>Back: Multer saves files to backend uploads/
    Back->>DB: Query active agents specialised in category or "All"
    DB-->>Back: Returns list of matching agents sorted by active workload
    alt Agents found
        Back->>Back: Selects agent with least active complaints
        Back->>Back: Sets status = "Open", assigns agentId
        Back->>DB: Increment agent's active workload count
        Back->>DB: Create assigned notification for Agent
    else No agents found
        Back->>Back: Sets status = "Pending", assignedTo = null
    end
    Back->>DB: Save Complaint details
    Back->>DB: Create submitted notification for Admin
    Back-->>Front: Returns populated 201 Created Complaint
    deactivate Back
    Front-->>User: Display successful ID (CMP-YYYY-XXXXXX)
    alt Agent was assigned
        Agent->>Front: Checks notification dropdown
        Front->>Agent: Alert: "New Complaint Assigned"
    end
```

---

## 7. Setup & Local Development Quick Start

### Prerequisites
* **Node.js** (v18+)
* **MongoDB** (Local instance or MongoDB Atlas account)

### Running Locally

1. **Clone and open the directory**:
   ```bash
   cd online_complaint
   ```
2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   # Create a .env file based on .env.example
   npm run dev
   ```
3. **Frontend Setup**:
   ```bash
   cd ../frontend
   npm install
   # Create a .env file based on .env.example
   npm run dev
   ```
4. **Seed Database**:
   To populate the system with mock users and complaints:
   ```bash
   cd ../backend
   npm run seed
   ```

---

## 8. Production Deployment Guide

For step-by-step instructions on deploying the application to cloud environments:
* **Database**: MongoDB Atlas Cluster Setup
* **Backend REST API**: Render or Railway Hostings
* **Frontend SPA**: Vercel or Netlify (including single page routing fallback redirects)

Please read the complete [DEPLOYMENT.md](file:///c:/Users/Sai%20Nikhil/OneDrive/Desktop/online_complaint/DEPLOYMENT.md) located in the project root folder.

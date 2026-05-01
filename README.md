# TaskFlow — Team Task Manager

A full-stack web application for managing projects and tasks across teams, with role-based access control (Admin / Member).

---

## Features

- **Authentication** — JWT-based signup & login; token stored in localStorage; protected routes
- **Role-Based Access Control** — Admins can manage all projects, tasks, and users; Members can only view/edit what they're assigned to
- **Projects** — Create, view, and delete projects with colour-coded progress tracking
- **Tasks** — Create, assign, update status & priority; list view and Kanban board
- **Dashboard** — At-a-glance stats: total tasks, in-progress, overdue, project completion
- **Team Management** (Admin) — Promote/demote members, invite new users, remove members
- **Overdue Detection** — Tasks past their due date surface automatically on the dashboard

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose ODM |
| Auth | JWT (`jsonwebtoken`), `bcryptjs` |
| Validation | `express-validator` |
| Frontend | React 18, React Router v6 |
| HTTP Client | Axios |
| Bundler | Vite |
| Deploy | Railway |

---

## Project Structure

```
taskflow/
├── server/
│   ├── index.js              # Express entry point
│   ├── config/
│   │   ├── db.js             # MongoDB connection
│   │   └── seed.js           # Demo data seeder
│   ├── middleware/
│   │   ├── auth.js           # protect / adminOnly / projectMember
│   │   └── validate.js       # express-validator runner
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   └── routes/
│       ├── auth.js           # POST /signup, /login  GET /me
│       ├── users.js          # GET / PATCH /:id/role  DELETE /:id
│       ├── projects.js       # Full CRUD + member tasks
│       └── tasks.js          # Full CRUD with RBAC
├── client/
│   ├── index.html            # Vite entry point
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx           # Routes + PrivateRoute / AdminRoute
│       ├── index.css
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── hooks/
│       │   └── useData.js    # useTasks, useProjects, useUsers, useProject
│       ├── utils/
│       │   └── api.js        # Axios instance with JWT interceptor
│       ├── components/
│       │   └── Layout.jsx    # Sidebar + Outlet shell
│       └── pages/
│           ├── LoginPage.jsx
│           ├── SignupPage.jsx
│           ├── DashboardPage.jsx
│           ├── ProjectsPage.jsx
│           ├── ProjectDetailPage.jsx
│           ├── TasksPage.jsx
│           └── TeamPage.jsx
├── package.json              # Backend deps + scripts
├── railway.toml              # Railway deployment config
├── .env.example              # Required env vars (no secrets)
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- MongoDB (local install or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)

### 1. Clone and install

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow

# Install backend dependencies
npm install

# Install frontend dependencies
cd client && npm install && cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set at minimum:

```
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=change_this_to_a_long_random_string
```

### 3. Seed demo data (optional)

```bash
npm run seed
```

Creates three projects, nine tasks, and four demo users:

| Email | Password | Role |
|---|---|---|
| alex@demo.com | password | Admin |
| sam@demo.com | password | Member |
| priya@demo.com | password | Member |
| jordan@demo.com | password | Member |

### 4. Run in development

```bash
# Terminal 1 — backend (port 5000)
npm run dev

# Terminal 2 — frontend (port 5173)
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173).

---

## API Reference

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | — | Register a new user |
| POST | `/auth/login` | — | Login, returns JWT |
| GET | `/auth/me` | ✓ | Get current user |

### Users

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/users` | Any | Admins get all; members get self |
| PATCH | `/users/:id/role` | Admin | Change role to admin/member |
| DELETE | `/users/:id` | Admin | Remove user |

### Projects

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/projects` | Any | Admins see all; members see theirs |
| POST | `/projects` | Admin | Create project |
| GET | `/projects/:id` | Member+ | Get project details |
| PATCH | `/projects/:id` | Admin | Update project |
| DELETE | `/projects/:id` | Admin | Delete project + tasks |
| GET | `/projects/:id/tasks` | Member+ | List project tasks |

### Tasks

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/tasks` | Any | Filter by `projectId`, `assignedTo`, `status`, `priority` |
| POST | `/tasks` | Member+ | Create task in a project you belong to |
| GET | `/tasks/:id` | Member+ | Get task |
| PATCH | `/tasks/:id` | Creator/Assignee/Admin | Update task |
| DELETE | `/tasks/:id` | Creator/Admin | Delete task |

---

## Deploying to Railway

1. Push your repo to GitHub
2. Create a new project on [Railway](https://railway.app)
3. Add a **MongoDB** plugin (or connect an Atlas URI)
4. Set environment variables in the Railway dashboard (see `.env.example`)
5. Railway reads `railway.toml` and runs `npm run build` then `npm start`

The Express server serves the built React app in production from `client/dist`.

---

## Role Permissions Summary

| Action | Admin | Member |
|---|---|---|
| View all projects | ✅ | ❌ (own only) |
| Create / delete projects | ✅ | ❌ |
| Add / remove team members | ✅ | ❌ |
| Change user roles | ✅ | ❌ |
| Create tasks (in own projects) | ✅ | ✅ |
| Update task status/priority | ✅ | ✅ (if assigned/creator) |
| Reassign tasks | ✅ | ❌ |
| Delete tasks | ✅ | ✅ (if creator) |

---

## License

MIT

“Full-stack Transport Management System built using MERN stack with features like authentication, vehicle management, trip tracking, and analytics dashboard.”


# 🚛 Transport Management System (TMS)

A full-stack production-ready Transport Management System built with the MERN stack.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Test Credentials](#test-credentials)

---

## ✨ Features

- **Authentication** — JWT-based auth with role-based access (Admin, Operator, Driver)
- **Vehicle Management** — Full CRUD, status tracking, location updates
- **Driver Management** — Profile management, vehicle assignment, availability tracking
- **Trip Management** — Create/assign trips, track status, route optimization
- **Payment Processing** — Auto-generated invoices, payment status tracking
- **Analytics Dashboard** — Revenue trends, fleet stats, Recharts visualizations
- **Real-time Location** — Vehicle GPS coordinate storage and retrieval

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| State | React Context API |
| HTTP | Axios |

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & setup

```bash
git clone <your-repo-url>
cd tms
```

### 2. Backend Setup

```bash
cd backend
npm install

# Copy env example and fill in your values
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start development server
npm run dev

# (Optional) Seed the database with sample data
npm run seed
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Copy env example
cp .env.example .env
# Edit VITE_API_URL if needed

# Start development
npm run dev
```

The app will be running at:
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000

---

## 📁 Project Structure

```
tms/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── vehicleController.js
│   │   ├── driverController.js
│   │   ├── tripController.js
│   │   ├── paymentController.js
│   │   ├── dashboardController.js
│   │   ├── locationController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js               # JWT protect + role authorize
│   │   └── errorHandler.js       # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Vehicle.js
│   │   ├── Driver.js
│   │   ├── Trip.js
│   │   ├── Payment.js
│   │   └── LocationLog.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── vehicleRoutes.js
│   │   ├── driverRoutes.js
│   │   ├── tripRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── locationRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── seed.js               # Database seeder
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/            # Reusable UI components
    │   │   └── layout/            # Layout with sidebar
    │   ├── context/
    │   │   └── AuthContext.jsx    # Auth state management
    │   ├── pages/
    │   │   ├── auth/              # Login, Register
    │   │   ├── dashboard/         # Analytics dashboard
    │   │   ├── vehicles/          # Vehicle management
    │   │   ├── drivers/           # Driver management
    │   │   ├── trips/             # Trip management
    │   │   ├── payments/          # Payment tracking
    │   │   └── users/             # User management (admin)
    │   ├── services/
    │   │   └── api.js             # Axios instance with interceptors
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── .env.example
```

---

## 📡 API Documentation

Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login user |
| GET | `/auth/me` | Private | Get current user |
| PUT | `/auth/password` | Private | Update password |

### Vehicles
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/vehicles` | Private | Get all vehicles |
| POST | `/vehicles` | Admin/Operator | Create vehicle |
| GET | `/vehicles/:id` | Private | Get vehicle by ID |
| PUT | `/vehicles/:id` | Admin/Operator | Update vehicle |
| DELETE | `/vehicles/:id` | Admin/Operator | Delete vehicle |
| PUT | `/vehicles/:id/location` | Private | Update GPS location |

### Drivers
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/drivers` | Private | Get all drivers |
| POST | `/drivers` | Admin/Operator | Create driver |
| GET | `/drivers/:id` | Private | Get driver by ID |
| PUT | `/drivers/:id` | Admin/Operator | Update driver |
| DELETE | `/drivers/:id` | Admin/Operator | Delete driver |
| PUT | `/drivers/:id/assign-vehicle` | Admin/Operator | Assign vehicle |

### Trips
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/trips` | Private | Get all trips |
| POST | `/trips` | Admin/Operator | Create trip |
| GET | `/trips/:id` | Private | Get trip by ID |
| PUT | `/trips/:id` | Private | Update trip/status |
| DELETE | `/trips/:id` | Admin/Operator | Delete trip |

### Payments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/payments` | Private | Get all payments |
| GET | `/payments/:id` | Private | Get payment by ID |
| PUT | `/payments/:id` | Admin/Operator | Update payment status |
| GET | `/payments/stats` | Private | Revenue statistics |

### Dashboard
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/dashboard/stats` | Private | Full dashboard stats |

---

## 🔑 Test Credentials

After running `npm run seed` in the backend:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@tms.com | Admin@1234 |
| Operator | operator@tms.com | Operator@1234 |
| Driver | driver@tms.com | Driver@1234 |

---

## 🌐 Deployment

### Backend → Render

1. Push code to GitHub
2. Create new **Web Service** on [render.com](https://render.com)
3. Connect your GitHub repo
4. Configure:
   - **Root directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add environment variables:
   ```
   MONGODB_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_super_secret_key_minimum_32_chars
   JWT_EXPIRE=7d
   NODE_ENV=production
   FRONTEND_URL=https://your-app.netlify.app
   ```
6. Deploy!

### Frontend → Netlify

1. Create `netlify.toml` in frontend folder (already included)
2. Go to [netlify.com](https://netlify.com) → New Site → Import from Git
3. Configure:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
5. Deploy!

---

## 🔒 Environment Variables

### Backend `.env`
```env
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_here
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use this for any project!

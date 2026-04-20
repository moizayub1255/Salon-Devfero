# GlowFlow - Salon Management Backend (Microservices)

[![Node.js](https://img.shields.io/badge/Node.js-18+-informational)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-black)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen)](https://mongoosejs.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Serverless-orange)](https://vercel.com/)

## 📖 Description

**GlowFlow Backend** is a scalable microservices architecture powering the GlowFlow salon management system. Built with Node.js, Express, and MongoDB, it consists of **3 independent services**:

| Service               | Port (Local) | Purpose                   | Key Features                                                        |
| --------------------- | ------------ | ------------------------- | ------------------------------------------------------------------- |
| **booking-service**   | 4001         | Appointments & Scheduling | Bookings CRUD, Calendar, Walk-ins, Business hours                   |
| **user-service**      | 4002         | Users & Auth              | Registration, Profiles, JWT auth, Roles (Admin/Manager/Worker/User) |
| **inventory-service** | 4003         | Products & Stock          | Inventory tracking, Services/Products CRUD, Usage                   |

Each service is **Vercel serverless-ready** with CORS for frontend integration.

## ✨ Features

- **RESTful APIs**: CRUD operations with validation/security.
- **Database**: MongoDB (Mongoose ODM) per service or shared Atlas cluster.
- **Security**: Helmet, Rate limiting, CORS (Vercel/prod safe), JWT (user-service).
- **File Uploads**: Cloudinary integration (images/profiles/products).
- **Logging**: Morgan (user-service), Custom logs.
- **Deployment**: Vercel (30s timeout, 1GB mem).
- **Dev Tools**: Nodemon auto-restart.

**Inferred Endpoints** (test with Postman):

- `POST /api/bookings` (create)
- `GET /api/users/profile`
- `PUT /api/inventory/products/:id`
- Health: `/health` per service.

## 🛠️ Tech Stack

| Category      | Technologies                                        |
| ------------- | --------------------------------------------------- |
| **Runtime**   | Node.js 18+                                         |
| **Framework** | Express 4.18.2                                      |
| **DB**        | MongoDB + Mongoose (7.5-8.0)                        |
| **Auth**      | JWT, bcryptjs (user-service)                        |
| **Security**  | helmet, cors, express-rate-limit, express-validator |
| **Storage**   | Cloudinary, multer                                  |
| **Dev**       | nodemon, dotenv, morgan                             |
| **Deploy**    | Vercel (@vercel/node)                               |

## 📁 Folder Structure (Per Service)

```
backend/services/{booking-service,inventory-service,user-service}/
├── package.json       # Deps & scripts
├── vercel.json        # Vercel config
└── src/
    ├── index.js       # Express server
    ├── config/        # db.js (Mongo connect)
    ├── controllers/   # Request handlers
    ├── middleware/    # Auth/validation
    ├── models/        # Mongoose schemas
    ├── routes/        # API routes (e.g., bookingRoutes.js)
    ├── services/      # Business logic
    ├── utils/         # Helpers
    └── logs/          # Log files
```

Root: `.gitignore`, README.md.

## 🚀 Setup & GitHub Upload Instructions

### 1. Prerequisites

- **Node.js 18+** (`node -v`)
- **MongoDB**: Atlas (free tier) or local. Get connection string.
- **Cloudinary**: Account for uploads (get cloud_name, api_key, api_secret).
- **GitHub** account.

### 2. Clone & Install (Per Service)

```bash
# Clone full repo (frontend + backend)
git clone <repo-url> 
cd "Saloon Devfero-real copy" 
```

**For each service** (repeat 3x):

```bash
cd backend/services/booking-service  # Change to each: booking-service, inventory-service, user-service
npm install
```

### 3. Environment Variables (.env per service)

Create `.env` in each service root (add to .gitignore):

```
# Common
PORT=4001  # 4002 user, 4003 inventory
MONGO_URI=
CORS_ORIGIN=http://localhost:5173,https://your-frontend.vercel.app

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# JWT (user-service)
JWT_SECRET=your_super_secret_key
```

**Copy to all services**. Use `.env.example`.

### 4. Run Development Servers

**Single service**:

```bash
cd backend/services/booking-service
npm run dev  # nodemon src/index.js
```

Test: `http://localhost:4001/health`

**All services** (new terminals):

```bash
# Terminal 1: Booking
cd backend/services/booking-service && npm run dev

# Terminal 2: User
cd backend/services/user-service && npm run dev

# Terminal 3: Inventory
cd backend/services/inventory-service && npm run dev
```

Or install `concurrently`: Add to root package.json, `npm run dev:all`.

**Production build**: `npm start` (no nodemon).

### 5. GitHub Upload

1. Init Git (if new):
   ```bash
   git init
   git add .
   git commit -m "Initial GlowFlow fullstack commit"
   ```
2. Create GitHub repo (`Saloon-Devfero`).
3. Push:
   ```bash
   git remote add origin https://github.com/yourusername/Saloon-Devfero.git
   git branch -M main
   git push -u origin main
   ```

### 6. Test APIs

- Postman collection (create: health, POST users/bookings).
- Frontend connects automatically (update VITE_API_URL if needed).

## ☁️ Vercel Deployment (Per Service)

1. **Separate Repos** (recommended) or monorepo.
2. In each service dir:
   ```bash
   vercel --prod
   ```
3. Add env vars in Vercel dashboard.
4. Get URLs: `https://booking-service-your.vercel.app/api/...`

**Monorepo**: Use Vercel Git integration per service.

## 🧪 Testing & Monitoring

- **Health**: `/health`
- **Debug**: `/api/debug/headers` (booking).
- Logs in `src/logs/`.
- Postman/Newman for API tests.

## 🤝 Contributing

1. Fork, clone service.
2. `npm install`, add tests.
3. PR to service branch.

## 📞 Contact

Issues: GitHub.

**Scalable & Production-Ready! 🚀**

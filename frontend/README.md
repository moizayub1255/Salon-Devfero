# GlowFlow - Salon Management System (Frontend)

[![React](https://img.shields.io/badge/React-19.1.1-brightgreen)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.7-blue)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1.14-teal)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📖 Description

**GlowFlow** is a modern, full-featured salon management and booking system frontend built with React, Vite, and Tailwind CSS. It provides role-based dashboards for Admins, Managers, Workers (Staff), and Customers/Users. Key functionalities include appointment booking, inventory management, staff scheduling, payments, business reports, group events, and more. Authentication is handled via [Clerk](https://clerk.com), and it's optimized for production deployment on Vercel.

This frontend integrates with backend microservices (booking-service, inventory-service, user-service) via API calls.

## ✨ Features

- **Role-Based Dashboards**:
  - **Admin**: Complete salon control - Bookings, Customers, Staff, Services, Inventory, Payments, Marketing, Settings, Reports/Charts.
  - **Manager**: Staff management, Leave requests, Inventory oversight.
  - **Worker/Staff**: Personal bookings, Payments (Cash/Card), Inventory consumption, Leave requests.
  - **User/Customer**: Bookings history, Profile, Pre-bookings.
- **Booking & Calendar**: Full calendar (react-big-calendar), Multi-bookings, Walk-ins, Business hours, Staff availability.
- **Inventory & Services**: Product/Service CRUD, Collections, Usage tracking.
- **Payments**: Pay now/later modals, Payment links, Reports.
- **Reports & Analytics**: Charts (Revenue trends, Top services, Pie charts), PDF exports (html2canvas/jspdf).
- **Group & Events**: Private events, Group packages.
- **UI/UX**: Responsive design, Toast notifications, Modals, Dark mode ready (via context), Google Fonts (Poppins/Playfair).
- **Auth & Security**: Clerk integration for SignIn/SignUp, Role-protected routes.
- **Other**: Marketing tools, Notification settings, Business hours config.

## 🛠️ Tech Stack

| Category            | Technologies                                                      |
| ------------------- | ----------------------------------------------------------------- |
| **Framework**       | React 19.1.1, React Router DOM 7.9.4                              |
| **Build Tool**      | Vite 7.1.7                                                        |
| **Styling**         | Tailwind CSS 4.1.14                                               |
| **Auth**            | @clerk/react 6.2.0                                                |
| **UI/Icons**        | Lucide React 0.577.0, React Icons 5.5.0, Font Awesome             |
| **Calendar/Charts** | React Big Calendar 1.19.4, Chart.js 4.5.1 + react-chartjs-2 5.3.1 |
| **Utils**           | date-fns 4.1.0, html2canvas 1.4.1, jspdf 4.2.1                    |
| **Linting**         | ESLint 9.36.0 + React hooks plugins                               |
| **Deployment**      | Vercel                                                            |

## 📁 Folder Structure

```
frontend/
├── public/              # Static assets (images, icons)
├── src/
│   ├── components/      # Reusable UI (Header, Footer, Calendar, Modals, Charts)
│   ├── pages/           # Route pages (Home, Booking, SignIn, Admin/Manager pages)
│   ├── admin-dashoard/  # Admin dashboard (Sidebar, Stats, CRUD modals)
│   ├── manager-dashboard/ # Manager views
│   ├── user-dashboard/   # Customer dashboard
│   ├── worker-dashboard/ # Staff dashboard
│   ├── pages/Group&Events/ # Events pages
│   ├── utils/           # Helpers (auth.js, businessHoursUtils.js)
│   ├── context/         # React contexts (SettingsContext)
│   ├── config/          # Theme config
│   ├── App.jsx          # Root app with Router
│   └── main.jsx         # Entry point
├── package.json         # Dependencies & scripts
├── vite.config.js       # Vite + React + Tailwind config
├── tailwind.config.js   # Custom Tailwind config
├── vercel.json          # Vercel deployment config
└── README.md            # This file!
```

**Note**: Some folders have typos (e.g., `admin-dashoard` instead of `admin-dashboard`).

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- [Clerk Account](https://clerk.com) for auth (add keys to `.env`).

### Installation

1. Clone the repo:
   ```bash
   git clone <repo-url>
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` (example):

   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
   VITE_CLERK_SIGN_IN_URL=/sign-in
   VITE_CLERK_SIGN_UP_URL=/sign-up
   VITE_CLERK_AFTER_SIGN_IN_URL=/dashboard
   VITE_CLERK_AFTER_SIGN_UP_URL=/dashboard
   ```

   Backend API URLs if needed (e.g., `VITE_API_URL=http://localhost:3000`).

4. Run development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173).

5. Build for production:
   ```bash
   npm run build
   ```
   Preview: `npm run preview`.

### Scripts

| Script            | Description          |
| ----------------- | -------------------- |
| `npm run dev`     | Start dev server     |
| `npm run build`   | Build for production |
| `npm run lint`    | Lint code            |
| `npm run preview` | Preview build        |


## 🔗 Backend Integration

- **APIs**: Connects to `backend/services/` (booking-service, user-service, inventory-service).
- Example endpoints (update utils/auth.js or API hooks): `/api/bookings`, `/api/users`, etc.
- Run backend services locally or deploy to Vercel.

## 🚀 Deployment

1. Push to GitHub.
2. Connect to [Vercel](https://vercel.com), import repo.
3. Add env vars in Vercel dashboard.
4. Deploy! (vercel.json handles routing).

## 📱 Screenshots


## 🤝 Contributing

1. Fork & clone.
2. Install deps, run `npm run lint`.
3. Create branch `feat/your-feature`.
4. Commit & PR to `main`.

Fix linting: `npm run lint -- --fix`.

## 🙌 Acknowledgments

- [Clerk](https://clerk.com), [Tailwind](https://tailwindcss.com), [Vite](https://vitejs.dev).
- Images from public/assets.


**Happy Coding! 💅✨**

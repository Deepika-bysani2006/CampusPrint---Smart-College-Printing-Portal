# CampusPrint - College Printing Portal

CampusPrint is a full-stack smart printing portal for colleges. Students upload PDFs, configure print settings, pay online or offline, book a pickup slot, and track a tokenized order. Approved print shops manage queues in real time, while admins approve shops, manage pricing, and monitor activity.

## Stack

- Frontend: React, Tailwind CSS, React Router, Framer Motion, Axios, Socket.io client
- Backend: Node.js, Express.js, MongoDB, Mongoose, Socket.io
- Auth: Firebase Google Authentication on the client, JWT role sessions on the API
- Storage: Firebase Storage, Cloudinary, AWS S3, or local mock adapter
- Payments: Razorpay
- Deployment: Vercel frontend, Render/Railway backend

## Quick Start

```bash
npm run install:all
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up -d mongo
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:8080`

For local demos without third-party keys, set `STORAGE_PROVIDER=local` and `MOCK_RAZORPAY=true` in `backend/.env`.

If you do not use Docker, start MongoDB manually on `mongodb://127.0.0.1:27017/campusprint` or replace `MONGO_URI` with a MongoDB Atlas connection string.

## Seed Dummy Data

```bash
npm run seed
```

This creates demo students, shops, orders, pricing, and slots.

## Demo Credentials

- Admin login: `admin@campusprint.local` / `Admin@12345`
- Shop ID login: `CP-XEROX-001` / `Shop@12345`
- Student login uses Google/Firebase in production; local demo can use the profile completion flow after token setup.

## Environment

See:

- [backend/.env.example](backend/.env.example)
- [frontend/.env.example](frontend/.env.example)

## Deployment Notes

### Backend on Render or Railway

1. Create a MongoDB Atlas database.
2. Add all variables from `backend/.env.example`.
3. Set build command: `npm install`.
4. Set start command: `npm start`.
5. Add the frontend URL to `CLIENT_URL`.

### Frontend on Vercel

1. Import the `frontend` folder.
2. Add all `VITE_*` variables from `frontend/.env.example`.
3. Set build command: `npm run build`.
4. Set output directory: `dist`.

## Architecture Highlights

- Separate role-based portals for Student, Print Shop Owner, and Admin.
- Socket.io emits live order and slot updates.
- Workload points enforce a maximum of 40 points per hour with a two-hour lead time.
- Uploaded PDFs are protected by authenticated routes and scheduled deletion after completion or 24 hours.
- When a shop marks an order as Completed, the backend deletes the PDFs immediately. The cron cleanup also removes expired storage files, with 24-hour expiry as a fallback.
- Razorpay order creation and signature verification are handled server-side.
- Auto-print architecture is exposed through a shop-only print dispatch API, ready to connect to a local print agent.

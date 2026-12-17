# Mahawar Home Services — Kota, Rajasthan

**Kota's Trusted Doorstep Experts — Led by Ajay Mahawar**  
Mobile-first local home services booking platform exclusively for **Kota, Rajasthan**.

- **Owner:** Ajay Mahawar
- **Phone / WhatsApp:** `+91 9782403313`
- **Service Area:** Kota, Rajasthan only (15 km radius from Kota city center)
- **Payment Mode:** Pay After Service (Cash / UPI on Visit) by default; Razorpay online payments are optional.

---

## Services Offered

1. **Plumber** — Tap/Leakage Repair, Bathroom Fitting, Tank & Pipeline Work (Starts ₹149)
2. **Electrician** — Fan/Light Fitting, Wiring, Switchboard, Inverter & MCB Repair (Starts ₹149)
3. **Carpenter** — Door/Lock Repair, Furniture Fitting, Modular Work (Starts ₹199)
4. **AC & Appliance Repair** — AC Service/Gas Refill, Washing Machine, Fridge & Geyser (Starts ₹299)
5. **RO & Water Purifier Service** — RO Filter Replacement, Service & Installation (Starts ₹249)
6. **Home Cleaning & Pest Control** — Bathroom, Kitchen, Sofa, Full Home Cleaning & Pest Control (Starts ₹399)
7. **Painting & Wall Touch-up** — Wall Touch-up, Putty, Room Painting & Dampness Repair (Starts ₹199)

---

## Tech Stack

- **Frontend (`client/`):** React 18, Vite, Tailwind CSS, Leaflet + OpenStreetMap (zero API key / zero billing required), Lucide Icons, English/Hindi UI switcher
- **Backend (`server/`):** Node.js, Express, MongoDB + Mongoose, JWT Auth (Cookies + Bearer token), Helmet, CORS

---

## Local Setup

### 1. Prerequisites
- Node.js 18+ and npm
- MongoDB (local MongoDB Community or MongoDB Atlas connection string)

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` and set at minimum:
- `MONGO_URI` (your MongoDB connection string)
- `JWT_SECRET` (any long random secret)
- `FRONTEND_URL=http://localhost:5173`
- Optional: `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PHONE`, `SEED_ADMIN_PASSWORD` if you want `seed.js` to create Ajay Mahawar's `/admin` login.

Seed the Kota services into MongoDB and start the server:
```bash
npm run seed
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Frontend Setup (`client/`)
```bash
cd client
npm install
cp .env.example .env
```
Ensure `client/.env` has:
```env
VITE_API_URL=http://localhost:5000
VITE_BACKEND_URL=http://localhost:5000
```
Start the frontend:
```bash
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Production Deployment (Vercel + Render + MongoDB Atlas)

### 1. MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render).
3. Copy the connection string for `MONGO_URI`.

### 2. Backend on Render
1. Create a new **Web Service** pointing to the `server` directory.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Environment Variables:
   - `NODE_ENV=production`
   - `MONGO_URI=<your-atlas-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - Optional: `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PHONE`, `SEED_ADMIN_PASSWORD` (then run `npm run seed` once via Render Shell).
   - Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

### 3. Frontend on Vercel
1. Import the repo in Vercel and set **Root Directory** to `client`.
2. Framework Preset: `Vite` (Build command `npm run build`, Output directory `dist`).
3. Environment Variables:
   - `VITE_API_URL=https://<your-render-backend>.onrender.com`
   - `VITE_BACKEND_URL=https://<your-render-backend>.onrender.com`

---

## Owner Quick Guide (Non-Tech)

### How to Change Phone Number, Areas, or Brand Details
All business info is stored in two matching files:
- Frontend: `client/src/config/siteConfig.js`
- Backend: `server/config/siteConfig.js`

Open those files to update:
- `ownerName`, `brandName`, `phone`, `displayPhone`, `telLink`, `whatsappBaseUrl`
- `localities` (add/remove Kota areas)
- `allowedPincodes` & `serviceRadiusKm`

### How to Use `/admin` on Your Phone
1. Tap **Login** in the website menu and sign in with your Admin email/phone & password.
2. Tap **Admin** to open `/admin`:
   - **Overview:** See Today's Bookings, Pending, Confirmed, and Completed counts at a glance.
   - **Bookings:** Filter by Status, Service, or Kota Locality. Tap **Call Customer**, **WhatsApp Customer**, or **Open Location in Maps**, and tap a status button (`Pending` → `Confirmed` → `Assigned` → `Completed`).
   - **Services & Prices:** Edit ₹ starting charges or pause/enable any service category anytime.

---

## License
Licensed under the MIT License — see [LICENSE](LICENSE).

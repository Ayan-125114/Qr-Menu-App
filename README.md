# QR Menu Restaurant Ordering App

A full-stack QR code restaurant menu and ordering system built with **React + Vite + Tailwind CSS** and **Express + MongoDB (Mongoose)**.

Customers scan a table QR code to browse the live menu and place orders directly. All orders appear in real time on the **Owner Dashboard** (no WhatsApp redirection), where the restaurant owner can manage orders, edit/add/delete/toggle stock for dishes, and generate printable QR codes for every table.

---

## Project Structure

```text
qr-menu-app/
├── api/
│   └── index.cjs                    # Vercel serverless entry wrapping Express app
├── src/
│   ├── config/
│   │   └── restaurant.js            # Restaurant name, currency, and categories
│   ├── services/
│   │   └── api.js                   # Centralized API calls to the backend
│   ├── utils/
│   │   └── sound.js                 # Audio chime for incoming orders
│   ├── components/
│   │   ├── customer/
│   │   │   ├── CustomerMenu.jsx     # Live customer menu (auto-syncs with backend)
│   │   │   ├── MenuItemCard.jsx     # Dish card with Veg/Non-Veg & stock status
│   │   │   ├── CartDrawer.jsx       # Slide-up checkout drawer
│   │   │   └── OrderSuccessModal.jsx
│   │   └── owner/
│   │       ├── OwnerDashboard.jsx   # Main owner panel shell & tab navigation
│   │       ├── OrdersTab.jsx        # Live orders (NEW -> PREPARING -> SERVED)
│   │       ├── MenuManagerTab.jsx   # Add, edit, delete & toggle dish stock
│   │       └── QrGeneratorTab.jsx   # Generate, download & print table QR codes
│   └── App.jsx                      # Routes between Customer Menu and Owner Panel
│
├── qr-menu-server/
│   ├── config/
│   │   └── db.js                    # MongoDB connection setup (cached for serverless)
│   ├── data/
│   │   └── sampleMenu.js            # Starter dishes for quick seeding
│   ├── models/
│   │   ├── MenuItem.js              # Dish schema
│   │   └── Order.js                 # Order schema
│   ├── routes/
│   │   ├── menuRoutes.js            # /api/menu CRUD + /api/menu/seed
│   │   └── orderRoutes.js           # /api/orders create, list, status update
│   ├── seed.js                      # CLI script to reset DB and insert sample menu
│   ├── app.js                       # Express app (also serves dist/ in production)
│   ├── server.js                    # Standalone Node server entry point
│   └── .env.example                 # Required backend environment variables
├── render.yaml                      # Render Blueprint (single full-stack web service)
└── vercel.json                      # Vercel config (Vite frontend + /api serverless)
```

---

## Local Development

### 1. Start the Backend (`qr-menu-server`)

```bash
cd qr-menu-server
npm install
cp .env.example .env   # Add your MongoDB connection string in MONGO_URI
npm run seed           # Optional: clear DB & load 12 sample dishes
npm run dev
```

### 2. Start the Frontend

```bash
npm install
npm run dev
```

---

## Deployment

### Option A: Deploy Full-Stack on Render (Recommended — Free & Simple)

1. Push your code to GitHub (already configured with `render.yaml`).
2. Log in to [Render](https://render.com) → **New +** → **Blueprint** (or **New Web Service**).
3. Connect your `Ayan-125114/Qr-Menu-App` repository.
4. When prompted for environment variables, paste your MongoDB Atlas URI as `MONGO_URI`.
5. Click **Apply / Create Web Service**. Render will build the frontend + backend and give you one live URL (e.g. `https://qr-menu-app.onrender.com`).

> Make sure MongoDB Atlas **Network Access** allows `0.0.0.0/0` so cloud servers can connect.

### Option B: Deploy Full-Stack on Vercel

1. Log in to [Vercel](https://vercel.com) → **Add New Project** → import `Ayan-125114/Qr-Menu-App`.
2. Vercel detects `vercel.json` automatically.
3. Under **Environment Variables**, add `MONGO_URI` with your MongoDB Atlas connection string.
4. Click **Deploy**.

---

## Key URLs

- **Customer Menu (Takeaway):** `/`
- **Customer Menu (Table QR):** `/?table=5`
- **Owner Dashboard (Orders, Menu Manager, QR Generator):** `/?view=owner`

## Customizing Restaurant Info

Edit `src/config/restaurant.js` to change the restaurant name, tagline, currency symbol, or menu categories in one place.

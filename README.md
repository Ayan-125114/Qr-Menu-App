# QR Menu Restaurant Ordering App

A full-stack QR code restaurant menu and ordering system built with **React + Vite + Tailwind CSS** and **Express + MongoDB (Mongoose)**.

Customers scan a table QR code to browse the live menu and place orders directly. All orders appear in real time on the **Owner Dashboard** (no WhatsApp redirection), where the restaurant owner can manage orders, edit/add/delete/toggle stock for dishes, and generate printable QR codes for every table.

---

## Project Structure

```text
qr-menu-app/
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
└── qr-menu-server/
    ├── config/
    │   └── db.js                    # MongoDB connection setup
    ├── data/
    │   └── sampleMenu.js            # Starter dishes for quick seeding
    ├── models/
    │   ├── MenuItem.js              # Dish schema
    │   └── Order.js                 # Order schema
    ├── routes/
    │   ├── menuRoutes.js            # /api/menu CRUD + /api/menu/seed
    │   └── orderRoutes.js           # /api/orders create, list, status update
    ├── .env.example                 # Required backend environment variables
    └── server.js                    # Express entry point
```

---

## Quick Start

### 1. Start the Backend (`qr-menu-server`)

```bash
cd qr-menu-server
npm install
cp .env.example .env   # Add your MongoDB connection string in MONGO_URI
npm run dev
```

### 2. Start the Frontend

```bash
npm install
npm run dev
```

Optional: Create a `.env` file in the project root (see `.env.example`) if your backend runs on a custom URL:

```env
VITE_API_URL=http://localhost:5000
```

---

## Key URLs

- **Customer Menu (Takeaway):** `http://localhost:5173/`
- **Customer Menu (Specific Table):** `http://localhost:5173/?table=5`
- **Owner Dashboard:** `http://localhost:5173/?view=owner` (or `?view=kitchen`)

---

## Customizing Restaurant Info

Edit `src/config/restaurant.js` to change the restaurant name, tagline, currency symbol, or menu categories in one place.

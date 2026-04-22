# 🏥 Smart Food Order Management System for Hospital Patients
### Full-Stack MERN Application

A complete hospital food order management system with role-based dashboards for **Patients**, **Admins**, and **Kitchen Staff**.

---

## 📁 Project Structure

```
hospital-food-system/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── menuController.js      # Menu CRUD
│   │   ├── orderController.js     # Order operations
│   │   └── adminController.js     # Patient & dashboard management
│   ├── middleware/
│   │   └── auth.js                # JWT protect + role authorize
│   ├── models/
│   │   ├── Patient.js             # User schema (all roles)
│   │   ├── Menu.js                # Food item schema
│   │   └── Order.js               # Order schema
│   ├── routes/
│   │   ├── auth.js                # /api/auth/*
│   │   ├── menu.js                # /api/menu/*
│   │   ├── orders.js              # /api/orders/*
│   │   └── admin.js               # /api/admin/*
│   ├── seed.js                    # Sample data seeder
│   ├── server.js                  # Express entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/
        │   └── AuthContext.js     # Global auth state
        ├── services/
        │   └── api.js             # Axios + all API functions
        ├── components/
        │   └── Navbar.js          # Role-aware navigation
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── patient/
        │   │   ├── PatientDashboard.js
        │   │   ├── PatientMenu.js
        │   │   ├── PatientCart.js
        │   │   └── PatientOrders.js
        │   ├── admin/
        │   │   ├── AdminDashboard.js
        │   │   ├── ManagePatients.js
        │   │   ├── ManageMenu.js
        │   │   └── AllOrders.js
        │   └── kitchen/
        │       └── KitchenDashboard.js
        ├── App.js                 # Routes + guards
        ├── index.js
        └── index.css              # Global styles
```

---

## ⚙️ Prerequisites

Make sure you have these installed:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v16+ | https://nodejs.org |
| npm | v8+ | (comes with Node) |
| MongoDB | v5+ | https://www.mongodb.com/try/download/community |

---

## 🚀 Setup Instructions (Step-by-Step)

### Step 1 — Clone / Place the Project

```bash
# Navigate to where your project folder is
cd hospital-food-system
```

### Step 2 — Setup the Backend

```bash
# Enter the backend folder
cd backend

# Install all Node.js dependencies
npm install

# Create your environment configuration file
cp .env.example .env
```

Now open `backend/.env` and set your values:

```env
MONGO_URI=mongodb://localhost:27017/hospital_food_db
JWT_SECRET=my_super_secret_key_change_this_12345
PORT=5000
NODE_ENV=development
```

> **Important:** Change `JWT_SECRET` to a long random string before deploying to production.

### Step 3 — Start MongoDB

Make sure MongoDB is running locally:

```bash
# On macOS (with Homebrew)
brew services start mongodb-community

# On Linux (systemd)
sudo systemctl start mongod

# On Windows — start MongoDB service from Services panel
# Or run: net start MongoDB
```

### Step 4 — Seed the Database with Sample Data

```bash
# Still in the backend folder
npm run seed
```

This creates:
- **1 Admin** account
- **1 Kitchen Staff** account
- **3 Patient** accounts
- **24 Menu items** across all diet types

Expected output:
```
✅ Connected to MongoDB for seeding
🗑️  Cleared existing data
👥 Seeded 5 users
🍽️  Seeded 24 menu items
✅ Database seeded successfully!

📋 Test Credentials:
  Admin:   admin@hospital.com / admin123
  Kitchen: kitchen@hospital.com / kitchen123
  Patient: patient@hospital.com / patient123
```

### Step 5 — Start the Backend Server

```bash
# Development mode (auto-restarts on changes)
npm run dev

# OR production mode
npm start
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on http://localhost:5000
📋 Environment: development
```

### Step 6 — Setup the Frontend (New Terminal)

```bash
# From the project root
cd frontend

# Install React dependencies (takes 1-2 minutes)
npm install
```

### Step 7 — Start the React App

```bash
npm start
```

The browser opens automatically at: **http://localhost:3000**

---

## 🔑 Test Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@hospital.com | admin123 | Full system management |
| Kitchen | kitchen@hospital.com | kitchen123 | View & update order status |
| Patient | patient@hospital.com | patient123 | Browse menu, place orders |
| Patient | priya@hospital.com | patient123 | Liquid diet patient |
| Patient | arjun@hospital.com | patient123 | Low-sodium diet patient |

---

## 🌐 API Endpoints Reference

### Auth Endpoints (`/api/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new patient |
| POST | `/api/auth/login` | Public | Login (returns JWT token) |
| GET | `/api/auth/profile` | Any role | Get current user profile |
| PUT | `/api/auth/profile` | Any role | Update own profile |

### Menu Endpoints (`/api/menu`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/menu` | All logged in | Get all menu items (filterable) |
| GET | `/api/menu?dietType=diabetic` | All logged in | Filter by diet type |
| GET | `/api/menu?category=lunch` | All logged in | Filter by meal category |
| GET | `/api/menu/grouped` | All logged in | Menu grouped by diet type |
| GET | `/api/menu/:id` | All logged in | Get single menu item |
| POST | `/api/menu` | Admin only | Create menu item |
| PUT | `/api/menu/:id` | Admin only | Update menu item |
| DELETE | `/api/menu/:id` | Admin only | Delete menu item |

### Order Endpoints (`/api/orders`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/orders` | Patient | Place a new order |
| GET | `/api/orders/my-orders` | Patient | Get own orders |
| PUT | `/api/orders/:id/cancel` | Patient | Cancel pending order |
| GET | `/api/orders` | Admin/Kitchen | Get all orders |
| GET | `/api/orders/stats` | Admin | Today's order statistics |
| PUT | `/api/orders/:id/status` | Admin/Kitchen | Update order status |
| GET | `/api/orders/:id` | Any role | Get single order |

### Admin Endpoints (`/api/admin`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/dashboard` | Admin | Dashboard statistics |
| GET | `/api/admin/patients` | Admin | List all patients/staff |
| POST | `/api/admin/patients` | Admin | Create new user |
| GET | `/api/admin/patients/:id` | Admin | Get patient details |
| PUT | `/api/admin/patients/:id` | Admin | Update patient info |
| PUT | `/api/admin/patients/:id/diet` | Admin | Assign diet plan |
| DELETE | `/api/admin/patients/:id` | Admin | Delete patient |

---

## 📋 Sample API Requests

### Register a Patient

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "age": 45,
    "disease": "Type 2 Diabetes",
    "dietType": "diabetic",
    "wardNumber": "W-301"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "patient@hospital.com", "password": "patient123"}'
```

### Get Menu (with token)

```bash
curl http://localhost:5000/api/menu?dietType=diabetic \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Place an Order

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "items": [
      {"menuItemId": "MENU_ITEM_ID", "quantity": 2}
    ],
    "mealType": "lunch",
    "specialInstructions": "No spice please"
  }'
```

### Update Order Status (Kitchen)

```bash
curl -X PUT http://localhost:5000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer KITCHEN_JWT_TOKEN" \
  -d '{"status": "Preparing"}'
```

---

## 🎯 Features Summary

### Patient Dashboard
- View personalized diet-based menu
- Add items to cart with quantity control
- Place orders with meal type & special instructions
- Track real-time order status with progress bar
- Cancel pending orders
- View complete order history

### Admin Dashboard
- Live statistics (patients, orders, revenue)
- Diet distribution visualization
- Full patient CRUD with role management
- Diet plan assignment per patient
- Menu item management (add, edit, disable, delete)
- View all orders with status filter

### Kitchen Dashboard
- Kanban board view (Pending → Confirmed → Preparing → Ready)
- One-click status advancement
- Patient ward & diet info on each order card
- Auto-refresh every 20 seconds
- Special instruction alerts

---

## 🔐 Security Features

- Passwords hashed with **bcrypt** (10 salt rounds)
- **JWT** tokens with 7-day expiry
- Role-based route protection (patient/admin/kitchen)
- Expired token auto-logout with localStorage cleanup
- Input validation on both frontend and backend
- Price & item snapshots in orders (audit trail)

---

## 🍽️ Diet Types

| Diet | Color | Suitable For |
|------|-------|-------------|
| Normal | Green | General patients |
| Diabetic | Purple | Diabetes patients |
| Liquid | Blue | Post-operative |
| Low-Sodium | Orange | Hypertension |
| Vegetarian | Dark Green | Preference |
| High-Protein | Brown | Recovery patients |

---

## 🐛 Troubleshooting

**MongoDB connection refused:**
```bash
# Check if MongoDB is running
sudo systemctl status mongod
# Start if stopped
sudo systemctl start mongod
```

**Port 5000 already in use:**
```bash
# Change PORT in backend/.env to 5001
# And update frontend/package.json "proxy" field
```

**npm install errors:**
```bash
# Clear npm cache and retry
npm cache clean --force
npm install
```

**CORS errors in browser:**
- Ensure backend is running on port 5000
- Check `frontend/package.json` has `"proxy": "http://localhost:5000"`

---

## 🚢 Running Both Servers Simultaneously

Install `concurrently` for convenience:

```bash
# From the project root
npm init -y
npm install concurrently

# Add to root package.json scripts:
# "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm start\""
npm run dev
```

---

*Built with ❤️ using MongoDB, Express.js, React.js, and Node.js*

# CyberSpot — Admin & Top-Up Management System

A full-stack cybercafé management dashboard built with **Node.js**, **Express**, **MySQL**, and **Tailwind CSS**. It allows admins to manage members, stations, games, and real-time top-up transactions with Stripe integration and manual cash/online tracking.

---

## Features

- **Admin Dashboard (`public/dashboard.html`)**: Clean CRUD interface with modal forms, dropdown inputs for transaction status (`pending` / `paid`) and payment methods (`cash` / `online`), and instant table refreshes.
- **Top-Up Management**: Create, view, edit, and delete top-up transactions with before/after status change detection.
- **Stripe Checkout Support**: Endpoints for initiating and verifying online top-up sessions.
- **RESTful API**: Organized Express routes and controllers backed by MySQL.

---

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: MySQL (`cyberspot_db`)
- **Frontend**: HTML5, JavaScript (ES6+), Tailwind CSS
- **Payments**: Stripe API (`services/stripeServices.js`)

---

## Project Structure

```text
CyberComshopSystem/
├── controllers/
│   ├── stationControllers.js
│   └── topupController.js
├── database/
│   └── schema.sql
├── middlewares/
├── public/
│   ├── css/
│   ├── js/
│   ├── dashboard.html
│   ├── index.html
│   └── login.html
├── routes/
│   ├── apiRoutes.js
│   ├── gameRoute.js
│   ├── memberRoute.js
│   ├── sessionsRoute.js
│   ├── stationRoute.js
│   └── topupRoute.js
├── services/
│   ├── RAWG_services.js
│   └── stripeServices.js
├── .env
├── package.json
└── server.js
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create or update your `.env` file with your MySQL and Stripe credentials:
```env
PORT=8000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cyberspot_db
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### 3. Setup the Database
1. Open MySQL and create the database:
   ```sql
   CREATE DATABASE cyberspot_db;
   USE cyberspot_db;
   ```
2. Run the schema file located at `database/schema.sql`.
3. Ensure `topup_transactions` includes the following columns:
   - `transaction_id` (Primary Key)
   - `member_id`
   - `amount_php`
   - `hours_added`
   - `status` (`ENUM('pending', 'paid')`)
   - `payment_method` (`ENUM('cash', 'online')`)
   - `stripe_session_id`
   - `created_at`

### 4. Start the Server
```bash
npm run dev
```
*(or `node server.js`)*

Open your browser and go to:
- **Dashboard**: `http://localhost:8000/dashboard.html`

---

## API Endpoints (`/api/topup`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/topup` | Retrieve all top-up transactions (`topup_transactions`) |
| `POST` | `/api/topup/create-checkout-session` | Initiate a Stripe checkout session |
| `POST` | `/api/topup/verify/:sessionId` | Verify a Stripe payment session |
| `PUT` | `/api/topup/:id` | Update a transaction (`status`, `payment_method`, etc.) and report changes |
| `DELETE` | `/api/topup/:id` | Delete a single transaction by `transaction_id` |
| `DELETE` | `/api/topup/member/:memberId` | Delete all transactions for a specific member |
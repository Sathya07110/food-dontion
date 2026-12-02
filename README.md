# FoodLoop – Food Donation Platform (MERN Stack)

**FoodLoop** is a modern, responsive MERN-stack web application that connects food donors (restaurants, hotels, event organizers, supermarkets, and individuals) with verified NGOs and volunteers to reduce food waste and fight hunger.

## Tech Stack
- **MongoDB & Mongoose**: Data models for Users, Donors, NGOs, Volunteers, Food Categories, Locations, Donations, Requests, Allocations, Notifications, and Contact Messages (with automatic `mongodb-memory-server` fallback if local MongoDB is not running).
- **Express.js & Node.js**: REST APIs with JWT authentication, role-based access control (RBAC), Multer image uploads, workflow validations, and report aggregation.
- **React 18 + Vite + Tailwind CSS**: Green, White & Light Cream theme (`#238636` primary), responsive sidebar navigation, Recharts visualizations, and public-facing landing portal.

## Quick Start

```bash
# 1. Install all dependencies (already installed if setup completed)
npm run install:all

# 2. Run both Backend (port 5000) and Frontend (port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Accounts (Password: `password123`)
- **Admin**: `admin@foodloop.org`
- **Donor**: `donor@foodloop.org`
- **NGO / Receiver**: `ngo@foodloop.org`
- **Volunteer**: `volunteer@foodloop.org`

## Modules Implemented
- **Public Portal**: Hero ("Share Food, Spread Happiness"), Donate/Find Food CTAs, About FoodLoop, How It Works, Live Available Food Donations, Our Impact, Contact Us, and Footer.
- **Role-Based Dashboard**: Total Donations, Available Food, Food Distributed, Total Donors, Registered NGOs, Pending Requests, Recent Donations, Donation Status Chart, and Monthly Donation Report.
- **Master Modules**: User Master, Donor Master, NGO Master, Volunteer Master, Food Category Master, Food Location Master.
- **Transaction Modules**: Food Donation Form (auto-generated Donation ID & image upload), Donation Approval, Food Request Form, Food Allocation, Pickup Management, Delivery Management, and Donation History.
- **Reports Center**: Daily Donation, Monthly Donation, Donor-wise, NGO-wise, Food Category, Pending Donation, Completed Delivery, and Food Waste Reduction Reports (with CSV export & Print).

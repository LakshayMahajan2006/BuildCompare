
# 🏗️ BuildCompare

### Construction Material Price Comparison Portal

BuildCompare is a full-stack academic web application designed to simplify construction material procurement by enabling contractors to explore materials, compare supplier prices, discover suppliers, and submit purchase inquiries through a centralized platform.

## 🎯 Project Objectives

- Simplify construction material price comparison.
- Improve transparency in material pricing.
- Connect contractors with construction material suppliers.
- Reduce manual supplier research.
- Provide a centralized material procurement platform.

## ✨ Key Features

### Contractor Module
- User registration and login
- Material browsing and searching
- Category and price filters
- Supplier price comparison
- Supplier profiles
- Supplier inquiries
- Saved suppliers
- Contractor dashboard

### Supplier Module
- Supplier registration and login
- Supplier dashboard
- Material listing management
- Price and stock management

### Admin Module
- Admin dashboard
- User management interface
- Supplier verification interface

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router DOM

### Backend
- Node.js
- Express.js
- REST APIs
- bcryptjs
- CORS

### Database
- MySQL
- MySQL Workbench

## 🏛️ System Architecture

React Frontend
       ↓
Express REST API
       ↓
MySQL Database

## 🗄️ Database Structure

The database contains six tables:

- users
- materials
- supplier_listings
- inquiries
- saved_suppliers
- supplier_verification

## 📁 Project Structure

    construction-material-portal/
    ├── backend/
    │   ├── db.js
    │   ├── server.js
    │   └── package.json
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── data/
    │   ├── pages/
    │   ├── utils/
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    ├── package.json
    └── README.md

## 🚀 Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL Server
- MySQL Workbench

### Install Frontend Dependencies

    npm install

### Install Backend Dependencies

    cd backend
    npm install

### Database Configuration

Create or import the BuildCompare database named:

    buildcompare_db

Configure the MySQL connection using your local
database credentials. Never commit database passwords
to a public repository.

### Start the Frontend

    npm run dev

Frontend URL:

    http://localhost:5173

### Start the Backend

    cd backend
    npm start

Backend URL:

    http://localhost:5000

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/test-db | Test database connection |
| GET | /api/materials | Retrieve materials |
| GET | /api/suppliers | Retrieve suppliers |
| GET | /api/supplier-listings/:supplierId | Retrieve supplier listings |
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/inquiries | Submit an inquiry |

## 📊 Project Highlights

- 3 user roles
- 13 application routes
- 6 database tables
- 8 sample construction materials
- 6 sample suppliers
- 19 sample supplier listings
- Database-connected inquiry submission

## 📸 Screenshots

Application screenshots will be added here.

## 🔮 Future Enhancements

- Complete database integration of all dashboards
- Secure token-based authentication
- Real-time supplier responses
- Online payment integration
- Location-based supplier recommendations
- Email notifications
- Advanced price analytics
- Cloud deployment

## 📌 Project Status

Academic MVP implemented.

Core supplier browsing, price comparison and inquiry
submission are connected to MySQL. Some features
currently use localStorage and require further
integration for production deployment.

## 👨‍💻 Developer

Lakshay Mahajan

B.Tech - Computer Science and Engineering

## 📄 Disclaimer

This project is developed for educational and
demonstration purposes.
# ⚡ EV Sahayak – Smart Electric Vehicle Assistance Platform

**EV Sahayak** is a web-based platform designed to simplify the experience of electric vehicle owners by bringing essential EV-related services into one place.

The platform is built using the MERN stack, with a React frontend, Node.js and Express backend, and MongoDB database.

## 🚀 Project Overview

With the growing adoption of electric vehicles, finding charging facilities and managing EV-related services are becoming increasingly important.

EV Sahayak aims to provide a centralized platform for EV owners, helping them access vehicle-related assistance and manage charging station bookings.

## ✨ Key Features

The project includes the following application modules:

- **User Authentication:** Backend functionality for user authentication and account management.
- **Charging Station Management:** Backend functionality for managing charging station information.
- **Booking Management:** Backend functionality for handling charging station bookings.
- **Admin Authorization:** Middleware for managing administrator-level access.
- **Frontend Interface:** React-based user interface built with Vite.

*Note: The exact user-facing functionality depends on the current frontend implementation.*

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| JavaScript | Application development |
| CSS | Styling |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
ev-sahayak/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   └── stationController.js
│   │
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── Booking.js
│   │   ├── ChargingStation.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── stationRoutes.js
│   │
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

Follow these steps to run EV Sahayak locally.

### 1. Clone the Repository

```bash
git clone https://github.com/ipuneetsingh14/-ev-sahayak.git
```

### 2. Navigate to the Project

```bash
cd -ev-sahayak
```

### 3. Setup Frontend

```bash
cd client
npm install
```

### 4. Setup Backend

Open another terminal:

```bash
cd server
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Add the environment variables required by your backend configuration, such as your MongoDB connection string, authentication secret and any external API keys.

**Never upload your actual `.env` file or expose private credentials on GitHub.**

### 6. Run the Application

Start the frontend and backend using the development scripts defined in their respective `package.json` files.

## 🗄️ Database Models

The backend currently contains the following MongoDB models:

- **User:** Represents application users.
- **ChargingStation:** Represents charging station records.
- **Booking:** Represents charging station booking records.

## 🔌 Backend Architecture

The backend follows a modular structure:

- **Controllers:** Handle authentication, station and booking operations.
- **Routes:** Organize API endpoints into separate modules.
- **Middleware:** Handle authentication and administrator authorization.
- **Models:** Define MongoDB data structures.

## 🔮 Future Enhancements

Potential improvements for the platform include:

- Real-time charging station availability.
- Interactive maps and nearby charging station discovery.
- EV route planning and charging recommendations.
- Online payment integration.
- AI-powered assistance for EV owners.
- Booking history and notifications.

## 👨‍💻 Developer

**Puneet Singh**

B.Tech – Computer Science and Engineering  
KIET Group of Institutions

**GitHub:** [@ipuneetsingh14](https://github.com/ipuneetsingh14)

## 📌 Repository

[EV Sahayak – GitHub Repository](https://github.com/ipuneetsingh14/-ev-sahayak)

---

⭐ If you find this project interesting, consider giving the repository a star!
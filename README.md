# Support Ticket Management Application

A complete, responsive MERN-stack (MongoDB, Express, React, Node.js) Support Ticket Management Application. This application enables support agents to create client tickets, monitor metrics via a real-time summary dashboard, search & filter by status, category, or priority, view single ticket details in an interactive modal, navigate paginated tickets, and receive dynamic toast notifications.

---

## 🌟 Key Features

- **Dashboard Metrics**: Summary cards displaying total, open, in-progress, and resolved ticket counts.
- **Support Ticket Creation**: Input validation (title ≤ 50 chars, description ≤ 500 chars, category, priority).
- **Advanced Filtering & Search**: Filter tickets simultaneously by status, category, priority, and free-text search across titles and descriptions.
- **Backend & Frontend Pagination**: Configurable pagination (`page`, `limit`, `total`, `totalPages`) with page selector controls (`5`, `10`, `20`, `50` per page).
- **Single Ticket Detail Modal**: View complete ticket details using the single ticket API (`GET /api/tickets/:id`), copy ticket ID with 1-click, and transition status directly within the modal.
- **Toast Notifications**: Floating notifications for success, validation errors, and network issues.
- **UI Loading & Error States**: Shimmering skeleton loaders (`Skeleton.jsx`), connection retry card (`ErrorDisplay.jsx`), and interactive empty state (`EmptyState.jsx`).

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), JavaScript (ES6+), Vanilla CSS (Custom HSL color tokens, Glassmorphic styling, and keyframe animations).
- **Backend**: Node.js, Express.js (ES Modules syntax, `node --watch` execution).
- **Database**: MongoDB (Mongoose ODM).

---

## 📂 Project Directory Structure

```
Theta-Technolabs/
├── client/                      # React Frontend (Vite)
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   │   ├── DashboardHeader.jsx   # Main App Header
│   │   │   ├── SummaryDashboard.jsx  # Metrics summary cards with skeleton state
│   │   │   ├── TicketForm.jsx        # Ticket creation form with toast feedback
│   │   │   ├── FilterBar.jsx         # Status tabs, category/priority selects & search
│   │   │   ├── TicketCard.jsx        # Individual ticket card item
│   │   │   ├── TicketList.jsx        # Ticket list manager with paginated fetch
│   │   │   ├── TicketDetailModal.jsx # Single ticket detail modal (GET /api/tickets/:id)
│   │   │   ├── Pagination.jsx        # Page navigation & per-page limit controls
│   │   │   ├── ToastContext.jsx      # Global Toast notification provider & hook
│   │   │   ├── Skeleton.jsx          # Shimmer skeleton loader placeholders
│   │   │   ├── EmptyState.jsx        # Empty state card with reset filters button
│   │   │   └── ErrorDisplay.jsx      # Connection error card with retry button
│   │   ├── App.jsx                   # Main container wrapped in ToastProvider
│   │   ├── index.css                 # Dark mode, glassmorphism, animations
│   │   └── main.jsx
│   ├── .env                     # Frontend environment configuration
│   ├── index.html
│   └── package.json
│
├── server/                      # Express Backend REST API
│   ├── src/
│   │   ├── controllers/
│   │   │   └── ticketsController.js # Route logic handlers & validations
│   │   ├── models/
│   │   │   └── ticketSchema.js      # Mongoose Schema definition
│   │   ├── routes/
│   │   │   └── ticketsRoutes.js     # Endpoint routes mapping
│   │   └── index.js                 # API Express setup and DB connection
│   ├── .env                     # Server environment settings
│   └── package.json
│
├── .gitignore                   # Workspace git ignores
└── README.md                    # Project documentation
```

---

## 🚀 Setup & Execution Guide

### Prerequisites
- **Node.js**: v18+ recommended
- **MongoDB**: Local MongoDB instance running on port 27017, or a MongoDB Atlas cloud URI.

---

### 1. Backend Setup

1. Open a terminal and navigate to the `/server` directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `server/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/ticket-db
   ```

4. Start the backend API dev server:
   ```bash
   npm run dev
   ```
   The backend API will run on **`http://localhost:5000`**.

---

### 2. Frontend Setup

1. Open a new terminal and navigate to the `/client` directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/tickets
   ```

4. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   Open your browser to **`http://localhost:5173`**.

---

## 🔑 Environment Variables Details

### Backend (`server/.env`)
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port for Express server |
| `MONGO_URI` | `mongodb://localhost:27017/ticket-db` | Database connection URI |

### Frontend (`client/.env`)
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:5000/api/tickets` | Base URL for ticket REST API endpoints |

---

## 📡 API Specification & Endpoints List

Base Endpoint URL: `http://localhost:5000/api/tickets`

### 1. Get Summary Stats
- **URL**: `/summary/stats`
- **Method**: `GET`
- **Description**: Returns statistics count of tickets grouped by status.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "total": 33,
      "open": 12,
      "in_progress": 15,
      "resolved": 6
    }
  }
  ```

---

### 2. Fetch Paginated Tickets (With Filtering & Search)
- **URL**: `/`
- **Method**: `GET`
- **Query Parameters**:
  - `status` (*Optional*, Enum: `open`, `in_progress`, `resolved`)
  - `category` (*Optional*, Enum: `technical`, `payment`, `account`, `general`)
  - `priority` (*Optional*, Enum: `low`, `medium`, `high`, `urgent`)
  - `search` (*Optional*, String: matches title or description)
  - `page` (*Optional*, Integer, Default: `1`)
  - `limit` (*Optional*, Integer, Default: `10`, Max: `100`)
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 10,
    "total": 33,
    "page": 1,
    "totalPages": 4,
    "limit": 10,
    "data": [
      {
        "_id": "669b7a421e428c0012345678",
        "title": "Database Connection Timeout",
        "description": "MongoDB server returned connection timeout during peak hours.",
        "status": "open",
        "priority": "high",
        "category": "technical",
        "createdAt": "2026-07-20T10:00:00.000Z",
        "updatedAt": "2026-07-20T10:00:00.000Z"
      }
    ]
  }
  ```

---

### 3. Fetch Single Ticket Details
- **URL**: `/:id`
- **Method**: `GET`
- **URL Parameter**: `id` (MongoDB ObjectId string)
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "669b7a421e428c0012345678",
      "title": "Database Connection Timeout",
      "description": "MongoDB server returned connection timeout during peak hours.",
      "status": "open",
      "priority": "high",
      "category": "technical",
      "createdAt": "2026-07-20T10:00:00.000Z",
      "updatedAt": "2026-07-20T10:00:00.000Z"
    }
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found: Ticket with ID \"669b7a421e428c0012345678\" was not found."
  }
  ```

---

### 4. Create Support Ticket
- **URL**: `/`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "title": "Login Error on Mobile Safari",
    "description": "Users reporting 401 Unauthorized when trying to log in on iOS Safari.",
    "category": "technical",
    "priority": "urgent"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Ticket created successfully.",
    "data": {
      "_id": "669b82141e428c0087654321",
      "title": "Login Error on Mobile Safari",
      "description": "Users reporting 401 Unauthorized when trying to log in on iOS Safari.",
      "status": "open",
      "priority": "urgent",
      "category": "technical",
      "createdAt": "2026-07-20T11:15:00.000Z",
      "updatedAt": "2026-07-20T11:15:00.000Z"
    }
  }
  ```

---

### 5. Update Ticket Status
- **URL**: `/:id/status`
- **Method**: `PATCH`
- **Body**:
  ```json
  {
    "status": "in_progress"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Ticket status updated successfully.",
    "data": {
      "_id": "669b7a421e428c0012345678",
      "status": "in_progress"
    }
  }
  ```

---

## 🖼️ UI Screenshots & Previews

### 1. Main Dashboard & Ticket List Interface
The main interface includes real-time dashboard summary metrics, new ticket submission form, multi-criteria filter bar, ticket list cards, and pagination controls:

Screenshot :- 
![alt text](image.png)


### 2. Single Ticket Detail Modal View (`GET /api/tickets/:id`)
Clicking any ticket card or its `👁️ Details` button fetches details using the single ticket API and presents an interactive detail view modal:

Screenshot :- 
![alt text](image-1.png)

### 3. Postman API Collection Screenshots
Postman Collection testing all REST endpoints (`GET /summary/stats`, `GET /tickets`, `GET /:id`, `POST /tickets`, `PATCH /:id/status`):

Screenshot :-
![alt text](image-3.png)




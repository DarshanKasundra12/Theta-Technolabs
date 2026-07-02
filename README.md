# Support Ticket Management Application

A complete, responsive MERN-stack (MongoDB, Express, React, Node.js) Support Ticket Management Application. This application allows support agents to log client requests, view metrics in a real-time summary dashboard, filter tickets, search queries, and transition ticket statuses.

---

## Tech Stack

- **Frontend**: React (Vite), JavaScript, Vanilla CSS (Custom HSL properties, Glassmorphic styling, and Keyframe animations).
- **Backend**: Node.js, Express.js (ES Modules syntax, `node --watch` live watch dev execution).
- **Database**: MongoDB (Mongoose Object Document Mapper).

---

## Directory Structure
```
Theta Technolabs/
├── client/                      # React Frontend application
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   │   ├── DashboardHeader.jsx
│   │   │   ├── SummaryDashboard.jsx # Self-fetching summary metrics
│   │   │   ├── TicketForm.jsx       # Self-submitting creation form
│   │   │   ├── FilterBar.jsx        # Status, category, and text query inputs
│   │   │   ├── TicketCard.jsx       # Single ticket view and status editor
│   │   │   └── TicketList.jsx       # Self-fetching list manager
│   │   ├── App.jsx              # Main stateless container
│   │   ├── index.css            # Dark mode, glassmorphic Vanilla CSS
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── server/                      # Express Backend REST API
│   ├── src/
│   │   ├── controllers/
│   │   │   └── tickets.controller.js # Logic handlers and strict validations
│   │   ├── models/
│   │   │   └── Ticket.js        # Mongoose Schema
│   │   ├── routes/
│   │   │   └── tickets.routes.js # Endpoint routing mappings
│   │   └── index.js             # API Express setup and DB connection
│   ├── .env.example             # Configuration settings template
│   └── package.json
│
├── .gitignore                   # Global file ignores
└── README.md                    # Project documentation
```

---

## Setup & Running Guide

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (running locally on port 27017, or a MongoDB Atlas cloud URI)

### 1. Backend Server Setup
1. Open a terminal and navigate to `/server`:
   ```bash
   cd server
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Set up configurations:
   ```bash
   cp .env.example .env
   ```
4. Start the backend developer API server (watches code for automatic restarts):
   ```bash
   npm run dev
   ```
   The backend API will run on **http://localhost:5000**.

### 2. Frontend React Setup
1. Open a new terminal and navigate to `/client`:
   ```bash
   cd client
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Boot up the Vite developer client:
   ```bash
   npm run dev
   ```
   Open the browser to **http://localhost:5173** (or the alternative fallback port printed in the terminal).

---

## Environment Variables (Server)
Located in `server/.env`:
- `PORT` (Default: `5000`): Port Express runs on.
- `MONGO_URI` (Default: `mongodb://localhost:27017/ticket-db`): MongoDB database connection connection string.

---

## API Specifications

Base URL: `http://localhost:5000/api/tickets`

### 1. Get Summary Stats
- **URL**: `/summary/stats`
- **Method**: `GET`
- **Description**: Returns count statistics of all tickets grouped by status.
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "total": 3,
      "open": 1,
      "in_progress": 1,
      "resolved": 1
    }
  }
  ```

### 2. Create Support Ticket
- **URL**: `/`
- **Method**: `POST`
- **Payload Headers**: `Content-Type: application/json`
- **Payload Body**:
  ```json
  {
    "title": "Printer Offline",
    "description": "The main office printer has lost its connection.",
    "category": "technical",
    "priority": "medium"
  }
  ```
- **Success Response (210 Created)**:
  ```json
  {
    "success": true,
    "message": "Ticket created successfully.",
    "data": {
      "_id": "6a4644016dcd9e36d1ef9194",
      "title": "Printer Offline",
      "description": "The main office printer has lost its connection.",
      "status": "open",
      "priority": "medium",
      "category": "technical",
      "createdAt": "2026-07-02T16:57:05.897Z",
      "updatedAt": "2026-07-02T16:57:05.897Z"
    }
  }
  ```

### 3. Fetch Tickets (Filtered & Searched)
- **URL**: `/`
- **Method**: `GET`
- **Query Parameters (Optional)**:
  - `status` (Enum: `open`, `in_progress`, `resolved`)
  - `category` (Enum: `technical`, `payment`, `account`, `general`)
  - `priority` (Enum: `low`, `medium`, `high`, `urgent`)
  - `search` (Text string: matches fields in title or description)
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "6a4644016dcd9e36d1ef9194",
        "title": "Printer Offline",
        "description": "The main office printer has lost its connection.",
        "status": "open",
        "priority": "medium",
        "category": "technical",
        "createdAt": "2026-07-02T16:57:05.897Z",
        "updatedAt": "2026-07-02T16:57:05.897Z"
      }
    ]
  }
  ```

### 4. Fetch Ticket Details
- **URL**: `/:id`
- **Method**: `GET`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "6a4644016dcd9e36d1ef9194",
      "title": "Printer Offline",
      "description": "The main office printer has lost its connection.",
      "status": "open",
      "priority": "medium",
      "category": "technical"
    }
  }
  ```

### 5. Update Ticket Status
- **URL**: `/:id/status`
- **Method**: `PATCH`
- **Payload Body**:
  ```json
  {
    "status": "in_progress"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Ticket status updated successfully.",
    "data": {
      "_id": "6a4644016dcd9e36d1ef9194",
      "title": "Printer Offline",
      "description": "The main office printer has lost its connection.",
      "status": "in_progress"
    }
  }
  ```

---

## Architectural Decisions & Development Assumptions

### 1. Separate State Management

Instead of keeping all API calls, form data, and functions inside `App.jsx`, each component manages its own data and logic.

**Benefits:**

* Components are easier to reuse.
* Only the required component updates instead of the whole page.
* The code is cleaner and easier to understand.

**How components stay updated:**
When a ticket is created or updated, the application sends a custom event called `'tickets-changed'`. Other components, such as the ticket list and dashboard cards, listen for this event and automatically fetch the latest data.

---

### 2. Input Validation Before Database

Before saving or updating data, the backend checks if the request is valid.

* If the MongoDB ID format is incorrect, it returns **400 Bad Request**.
* If the ID is valid but no ticket exists, it returns **404 Not Found**.
* The backend also checks:

  * Valid categories (`technical`, `payment`, `account`, `general`)
  * Valid priorities (`low`, `medium`, `high`, `urgent`)
  * Title length (maximum 50 characters)

If any validation fails, the user receives a clear error message.

---

### 3. Simple CSS Design

The project uses plain CSS instead of frameworks like Tailwind CSS.

**Features:**

* Dark mode interface.
* Responsive layout:

  * 1 column on mobile devices.
  * 2 columns on larger screens.
* Priority badges have different colors:

  * **High** → Red
  * **Urgent** → Magenta

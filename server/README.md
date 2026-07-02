# Support Ticket Manager - Backend API Server

A modular, validated Express REST API built with Node.js and MongoDB.

## Features
- **Strict Parameter Validation**: Validates string lengths, non-emptiness, Object ID formats, and schema enums before writing or updating records.
- **Custom Error Handling**: Returns clean JSON error responses with clear and readable explanations.
- **Real-Time Analytics**: Custom metrics endpoints compute totals and active status counts.

---

## Directory Structure
```
server/
├── src/
│   ├── controllers/
│   │   └── tickets.controller.js  # Request validation and DB actions
│   ├── models/
│   │   └── Ticket.js             # Mongoose DB schema
│   ├── routes/
│   │   └── tickets.routes.js     # API route mappings
│   └── index.js                  # Entrypoint, DB conn, Express app setup
├── .env                          # App secret keys (ignored by git)
├── .env.example                  # Environment template config
└── package.json                  # Scripts & dependencies
```

---

## Setup & Run

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   Copy `.env.example` to `.env` and adjust the variables:
   ```bash
   cp .env.example .env
   ```

3. **Start in development mode** (automatic watch reload):
   ```bash
   npm run dev
   ```

4. **Start in production mode**:
   ```bash
   npm start
   ```
The backend API server will listen on [http://localhost:5000](http://localhost:5000).

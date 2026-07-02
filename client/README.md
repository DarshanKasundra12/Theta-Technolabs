# Support Ticket Manager - React Client Dashboard

A premium, responsive ticket management frontend client built using React (Vite) and styled with Vanilla CSS.

## Features
- **Decentralized State**: Each component manages its own local state, API fetching hooks, and submissions, leaving the main `App.jsx` container stateless and clean.
- **Event-Driven Coordination**: Components synchronize data updates across each other by dispatching and listening to a custom `'tickets-changed'` window event.
- **Glassmorphic UI**: Tailored using custom HSL styling colors, glow animations, scroll actions, and fully responsive layouts.
- **Integrated Filters**: Supports filtering list cards by category enums, status tabs, and text queries in real time.

---

## Directory Structure
```
client/
├── src/
│   ├── components/
│   │   ├── DashboardHeader.jsx   # App Title presentational container
│   │   ├── SummaryDashboard.jsx  # Self-fetching stats count cards
│   │   ├── TicketForm.jsx        # Self-posting log ticket form
│   │   ├── FilterBar.jsx         # Status tabs, search, and category selectors
│   │   ├── TicketCard.jsx        # Individual ticket card layout with priority colors
│   │   └── TicketList.jsx        # Self-fetching list manager, mounts FilterBar & Cards
│   ├── App.jsx                   # Stateless root layout mounts components
│   ├── index.css                 # Premium Vanilla CSS styling custom properties
│   └── main.jsx                  # React DOM renderer setup
├── index.html                    # HTML entry point (contains Google Fonts link)
├── vite.config.js                # Vite build config
└── package.json                  # React packages and scripts
```

---

## Setup & Run

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the Vite development server**:
   ```bash
   npm run dev
   ```
Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Verify and build for production**:
   ```bash
   npm run build
   ```
The compiled files will build inside the `/dist` directory.

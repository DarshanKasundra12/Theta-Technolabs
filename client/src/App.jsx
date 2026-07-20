import React from 'react';
import DashboardHeader from './components/DashboardHeader';
import SummaryDashboard from './components/SummaryDashboard';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import { ToastProvider } from './components/ToastContext';

function App() {
  return (
    <ToastProvider>
      <div className="app-container">
        <DashboardHeader />

        <SummaryDashboard />

        <main className="content-grid">
          <TicketForm />

          <TicketList />
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;

import React from 'react';
import DashboardHeader from './components/DashboardHeader';
import SummaryDashboard from './components/SummaryDashboard';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';

function App() {
  return (
    <div className="app-container">
      <DashboardHeader />

      <SummaryDashboard />

      <main className="content-grid">
        <TicketForm />

        <TicketList />
      </main>
    </div>
  );
}

export default App;

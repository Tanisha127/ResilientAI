import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import Footer from '../components/Footer';
import OverviewPage from './OverviewPage';
import DemandPage from './DemandPage';
import RoutesPage from './RoutesPage';
import SimulationPage from './SimulationPage';
import ETAPage from './ETAPage';
import AlertsPage from './AlertsPage';
import SustainabilityPage from './SustainabilityPage';
import AIChat from "../components/AIChat";

export default function DashboardPage() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-64'}`}>
        <TopBar collapsed={collapsed} />
        <main className="flex-1 pt-14 p-6">
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/demand" element={<DemandPage />} />
            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/simulation" element={<SimulationPage />} />
            <Route path="/eta" element={<ETAPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/sustainability" element={<SustainabilityPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <AIChat />
    </div>
  );
}

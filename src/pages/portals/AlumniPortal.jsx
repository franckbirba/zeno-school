/**
 * AlumniPortal - Layout wrapper for alumni portal
 *
 * Uses standard Sidebar + Header layout.
 * Alumni-specific menu items are defined in Sidebar.jsx.
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar, Header } from '../../components/Layout';

// Alumni Portal Pages
import AlumniDashboard from './alumni/Dashboard';
import AlumniProfile from './alumni/Profile';
import AlumniCareer from './alumni/Career';
import AlumniExperiences from './alumni/Experiences';
import AlumniNetwork from './alumni/Network';

export default function AlumniPortal() {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [expandedSections, setExpandedSections] = React.useState([]);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      <Sidebar
        isOpen={sidebarOpen}
        expandedSections={expandedSections}
        toggleSection={toggleSection}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        <div className="relative flex-1">
          <main className="absolute inset-0 overflow-y-auto px-4 py-3">
            <Routes>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AlumniDashboard />} />
              <Route path="profile" element={<AlumniProfile />} />
              <Route path="career" element={<AlumniCareer />} />
              <Route path="experiences" element={<AlumniExperiences />} />
              <Route path="network" element={<AlumniNetwork />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

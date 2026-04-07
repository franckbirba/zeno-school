/**
 * PartnerPortal - Layout wrapper for partner portal
 *
 * Uses standard Sidebar + Header layout
 * Partner-specific menu items are defined in Sidebar.jsx
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar, Header } from '../../components/Layout';

// Partner Portal Pages
import PartnerDashboard from './partner/Dashboard';
import PartnerMeetings from './partner/Meetings';
import PartnerProfile from './partner/Profile';
import PartnerJobOffers from './partner/JobOffers';
import PartnerJobOfferForm from './partner/JobOfferForm';
import PartnerEvents from './partner/Events';

export default function PartnerPortal() {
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
              <Route path="dashboard" element={<PartnerDashboard />} />
              <Route path="meetings" element={<PartnerMeetings />} />
              <Route path="job-offers" element={<PartnerJobOffers />} />
              <Route path="job-offers/new" element={<PartnerJobOfferForm />} />
              <Route path="job-offers/:id/edit" element={<PartnerJobOfferForm />} />
              <Route path="events" element={<PartnerEvents />} />
              <Route path="profile" element={<PartnerProfile />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

/**
 * ParentPortal - Layout wrapper for parent portal
 *
 * Uses standard Sidebar + Header layout
 * Parent-specific menu items are defined in Sidebar.jsx
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar, Header } from '../../components/Layout';

// Parent Portal Pages
import ParentDashboard from './parent/Dashboard';
import ParentGrades from './parent/Grades';
import ParentAttendance from './parent/Attendance';
import ParentSchedule from './parent/Schedule';
import ParentDocuments from './parent/Documents';
import ParentPayments from './parent/Payments';
import ParentMeetings from './parent/Meetings';
import ParentMeetingRequestForm from './parent/MeetingRequestForm';
import ParentEvents from './parent/Events';
import ParentMessages from './parent/Messages';

export default function ParentPortal() {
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
              <Route path="dashboard" element={<ParentDashboard />} />
              <Route path="messages" element={<ParentMessages />} />
              <Route path="grades" element={<ParentGrades />} />
              <Route path="attendance" element={<ParentAttendance />} />
              <Route path="schedule" element={<ParentSchedule />} />
              <Route path="documents" element={<ParentDocuments />} />
              <Route path="payments" element={<ParentPayments />} />
              <Route path="meetings" element={<ParentMeetings />} />
              <Route path="meetings/new" element={<ParentMeetingRequestForm />} />
              <Route path="events" element={<ParentEvents />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

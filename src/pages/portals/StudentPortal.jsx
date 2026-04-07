/**
 * StudentPortal - Layout wrapper for student portal
 *
 * Uses standard Sidebar + Header layout
 * Student-specific menu items are defined in Sidebar.jsx
 */

import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar, Header } from '../../components/Layout';
import { useApiStore } from '../../store/apiStore';
import { useAuthStore } from '../../store/authStore';

// Student Portal Pages
import StudentOverview from './student/Overview';
import StudentModules from './student/Modules';
import StudentGrades from './student/Grades';
import StudentAttendance from './student/Attendance';
import StudentSchedule from './student/Schedule';
import StudentEvents from './student/Events';
import StudentDocuments from './student/Documents';
import StudentFinance from './student/Finance';
import StudentMessages from './student/Messages';
import StudentNewThread from './student/NewThread';
import StudentMeetings from './student/Meetings';
import StudentCareer from './student/Career';

export default function StudentPortal() {
  const { user } = useAuthStore();
  const {
    fetchStudents,
    fetchModules,
    fetchGrades,
    fetchAttendance,
    fetchEvents,
    fetchPayments,
  } = useApiStore();

  // Fetch all data on mount
  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchAttendance();
    fetchEvents();
    fetchPayments();
  }, [fetchStudents, fetchModules, fetchGrades, fetchAttendance, fetchEvents, fetchPayments]);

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
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<StudentOverview />} />
              <Route path="modules" element={<StudentModules />} />
              <Route path="grades" element={<StudentGrades />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="schedule" element={<StudentSchedule />} />
              <Route path="events" element={<StudentEvents />} />
              <Route path="documents" element={<StudentDocuments />} />
              <Route path="finance" element={<StudentFinance />} />
              <Route path="messages" element={<StudentMessages />} />
              <Route path="messages/new" element={<StudentNewThread />} />
              <Route path="meetings" element={<StudentMeetings />} />
              <Route path="career" element={<StudentCareer />} />
              <Route path="*" element={<Navigate to="overview" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

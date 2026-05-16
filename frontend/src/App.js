import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Auth
import Login from './pages/auth/Login';
import Profile from './pages/auth/Profile';

// Warden
import WardenDashboard from './pages/warden/Dashboard';
import WardenStudents from './pages/warden/Students';
import WardenReports from './pages/warden/Reports';
import WardenNotices from './pages/warden/Notices';
import WardenFeeReductions from './pages/warden/FeeReductions';
import WardenEmployees from './pages/warden/Employees';
import WardenInventory from './pages/warden/Inventory';
import WardenAttendance from './pages/warden/Attendance';

// Supervisor
import SupervisorDashboard from './pages/supervisor/Dashboard';
import SupervisorStudents from './pages/supervisor/Students';
import SupervisorRooms from './pages/supervisor/Rooms';
import SupervisorFees from './pages/supervisor/Fees';
import SupervisorMess from './pages/supervisor/Mess';
import SupervisorComplaints from './pages/supervisor/Complaints';
import SupervisorLeave from './pages/supervisor/Leave';
import SupervisorNotices from './pages/supervisor/Notices';
import SupervisorNoDue from './pages/supervisor/NoDue';
import SupervisorEmployees from './pages/supervisor/Employees';
import SupervisorInventory from './pages/supervisor/Inventory';
import SupervisorAttendance from './pages/supervisor/Attendance';
import SupervisorMessCommittee from './pages/supervisor/MessCommittee';

// Student
import StudentDashboard from './pages/student/Dashboard';
import StudentFees from './pages/student/Fees';
import StudentComplaints from './pages/student/Complaints';
import StudentLeave from './pages/student/Leave';
import StudentMess from './pages/student/Mess';
import StudentFeeReduction from './pages/student/FeeReduction';
import StudentAttendance from './pages/student/Attendance';

// Mess Committee
import MessCommitteeDashboard from './pages/mess_committee/Dashboard';
import MessCommitteeInventory from './pages/mess_committee/Inventory';
import MessCommitteeSuggestions from './pages/mess_committee/Suggestions';

function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{
          style: {
            fontFamily: 'Libre Baskerville, serif',
            background: '#fffdf7', color: '#1a1a1a',
            border: '1px solid #d4c9b0',
            boxShadow: '0 4px 20px rgba(26,58,92,0.12)',
          },
          success: { iconTheme: { primary: '#2d7a4f', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#b03030', secondary: '#fff' } },
        }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Warden */}
          <Route path="/warden"               element={<ProtectedRoute roles={['warden']}><WardenDashboard /></ProtectedRoute>} />
          <Route path="/warden/students"      element={<ProtectedRoute roles={['warden']}><WardenStudents /></ProtectedRoute>} />
          <Route path="/warden/reports"       element={<ProtectedRoute roles={['warden']}><WardenReports /></ProtectedRoute>} />
          <Route path="/warden/notices"       element={<ProtectedRoute roles={['warden']}><WardenNotices /></ProtectedRoute>} />
          <Route path="/warden/fee-reductions"element={<ProtectedRoute roles={['warden']}><WardenFeeReductions /></ProtectedRoute>} />
          <Route path="/warden/employees"     element={<ProtectedRoute roles={['warden']}><WardenEmployees /></ProtectedRoute>} />
          <Route path="/warden/inventory"     element={<ProtectedRoute roles={['warden']}><WardenInventory /></ProtectedRoute>} />
          <Route path="/warden/attendance"    element={<ProtectedRoute roles={['warden']}><WardenAttendance /></ProtectedRoute>} />

          {/* Supervisor */}
          <Route path="/supervisor"                   element={<ProtectedRoute roles={['supervisor']}><SupervisorDashboard /></ProtectedRoute>} />
          <Route path="/supervisor/students"          element={<ProtectedRoute roles={['supervisor']}><SupervisorStudents /></ProtectedRoute>} />
          <Route path="/supervisor/rooms"             element={<ProtectedRoute roles={['supervisor']}><SupervisorRooms /></ProtectedRoute>} />
          <Route path="/supervisor/fees"              element={<ProtectedRoute roles={['supervisor']}><SupervisorFees /></ProtectedRoute>} />
          <Route path="/supervisor/mess"              element={<ProtectedRoute roles={['supervisor']}><SupervisorMess /></ProtectedRoute>} />
          <Route path="/supervisor/complaints"        element={<ProtectedRoute roles={['supervisor']}><SupervisorComplaints /></ProtectedRoute>} />
          <Route path="/supervisor/leave"             element={<ProtectedRoute roles={['supervisor']}><SupervisorLeave /></ProtectedRoute>} />
          <Route path="/supervisor/notices"           element={<ProtectedRoute roles={['supervisor']}><SupervisorNotices /></ProtectedRoute>} />
          <Route path="/supervisor/no-due"            element={<ProtectedRoute roles={['supervisor']}><SupervisorNoDue /></ProtectedRoute>} />
          <Route path="/supervisor/employees"         element={<ProtectedRoute roles={['supervisor']}><SupervisorEmployees /></ProtectedRoute>} />
          <Route path="/supervisor/inventory"         element={<ProtectedRoute roles={['supervisor']}><SupervisorInventory /></ProtectedRoute>} />
          <Route path="/supervisor/attendance"        element={<ProtectedRoute roles={['supervisor']}><SupervisorAttendance /></ProtectedRoute>} />
          <Route path="/supervisor/mess-committee"    element={<ProtectedRoute roles={['supervisor']}><SupervisorMessCommittee /></ProtectedRoute>} />

          {/* Student */}
          <Route path="/student"              element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/fees"         element={<ProtectedRoute roles={['student']}><StudentFees /></ProtectedRoute>} />
          <Route path="/student/complaints"   element={<ProtectedRoute roles={['student']}><StudentComplaints /></ProtectedRoute>} />
          <Route path="/student/leave"        element={<ProtectedRoute roles={['student']}><StudentLeave /></ProtectedRoute>} />
          <Route path="/student/mess"         element={<ProtectedRoute roles={['student']}><StudentMess /></ProtectedRoute>} />
          <Route path="/student/fee-reduction"element={<ProtectedRoute roles={['student']}><StudentFeeReduction /></ProtectedRoute>} />
          <Route path="/student/attendance"   element={<ProtectedRoute roles={['student']}><StudentAttendance /></ProtectedRoute>} />

          {/* Mess Committee */}
          <Route path="/mess-committee"             element={<ProtectedRoute roles={['student']}><MessCommitteeDashboard /></ProtectedRoute>} />
          <Route path="/mess-committee/inventory"   element={<ProtectedRoute roles={['student']}><MessCommitteeInventory /></ProtectedRoute>} />
          <Route path="/mess-committee/suggestions" element={<ProtectedRoute roles={['student', 'supervisor', 'warden']}><MessCommitteeSuggestions /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar   from './components/Navbar';
import Footer   from './components/Footer';

import Home                  from './pages/Home';
import Login                 from './pages/Login';
import Register              from './pages/Register';
import Guidelines            from './pages/Guidelines';
import Announcements         from './pages/Announcements';
import StudentDashboard      from './pages/StudentDashboard';
import ApplicationForm       from './pages/ApplicationForm';
import ApplicationStatus     from './pages/ApplicationStatus';
import LLGDashboard          from './pages/LLGDashboard';
import AdminDashboard        from './pages/AdminDashboard';
import AdminApplicationDetail from './pages/AdminApplicationDetail';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-primary-950">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/"             element={<Home />} />
              <Route path="/login"        element={<Login />} />
              <Route path="/register"     element={<Register />} />
              <Route path="/guidelines"   element={<Guidelines />} />
              <Route path="/announcements" element={<Announcements />} />

              {/* Student routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>
              } />
              <Route path="/apply" element={
                <ProtectedRoute roles={['student']}><ApplicationForm /></ProtectedRoute>
              } />
              <Route path="/applications/:id" element={
                <ProtectedRoute><ApplicationStatus /></ProtectedRoute>
              } />

              {/* LLG President routes */}
              <Route path="/llg-portal" element={
                <ProtectedRoute roles={['llg_president']}><LLGDashboard /></ProtectedRoute>
              } />

              {/* Admin routes */}
              <Route path="/admin" element={
                <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
              } />
              <Route path="/admin/applications/:id" element={
                <ProtectedRoute roles={['admin']}><AdminApplicationDetail /></ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e3a8a',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#4ade80', secondary: '#1e3a8a' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#1e3a8a' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProtectedRoute } from '@/utils/roleGuard';
import { HomePage } from '@/pages/HomePage';
import { AuthPage } from '@/pages/AuthPage';
import { EventsPage } from '@/pages/EventsPage';
import { EventSignupPage } from '@/pages/EventSignupPage';
import { RulesPage } from '@/pages/RulesPage';
import { AdminDashboard } from '@/pages/dashboard/AdminDashboard';
import { MaintainerDashboard } from '@/pages/dashboard/MaintainerDashboard';
import { StudentDashboard } from '@/pages/dashboard/StudentDashboard';
import { EventFormPage } from '@/pages/dashboard/EventFormPage';
import { EventRegistrationsPage } from '@/pages/dashboard/EventRegistrationsPage';
import { SportFormPage } from '@/pages/dashboard/SportFormPage';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/*" element={<AuthPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id/signup" element={
            <ProtectedRoute roles={['STUDENT']}>
              <EventSignupPage />
            </ProtectedRoute>
          } />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/dashboard/admin" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/maintainer" element={
            <ProtectedRoute roles={['MAINTAINER', 'ADMIN']}>
              <MaintainerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student" element={
            <ProtectedRoute roles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/events/new" element={
            <ProtectedRoute roles={['ADMIN', 'MAINTAINER']}>
              <EventFormPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/events/:id/edit" element={
            <ProtectedRoute roles={['ADMIN', 'MAINTAINER']}>
              <EventFormPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/events/:id/registrations" element={
            <ProtectedRoute roles={['ADMIN', 'MAINTAINER']}>
              <EventRegistrationsPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/sports/new" element={
            <ProtectedRoute roles={['ADMIN', 'MAINTAINER']}>
              <SportFormPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/sports/:id/edit" element={
            <ProtectedRoute roles={['ADMIN', 'MAINTAINER']}>
              <SportFormPage />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

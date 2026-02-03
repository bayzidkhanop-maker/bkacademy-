
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import CoursePayment from './pages/CoursePayment';
import CourseWatch from './pages/CourseWatch';
import Services from './pages/Services';
import Community from './pages/Community';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import { UserRole } from './types';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Course Flow Routes */}
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:courseId" element={<CourseDetails />} />
                
                <Route 
                  path="/courses/:courseId/payment" 
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                      <CoursePayment />
                    </ProtectedRoute>
                  } 
                />
                
                <Route 
                  path="/courses/:courseId/watch" 
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.STUDENT, UserRole.ADMIN]}>
                      <CourseWatch />
                    </ProtectedRoute>
                  } 
                />

                <Route path="/services" element={<Services />} />
                
                {/* Community Route */}
                <Route path="/community" element={<Community />} />
                
                {/* Universal Profile Route */}
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />

                {/* Protected Student Routes */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                      <Dashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* Protected Admin Routes */}
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;

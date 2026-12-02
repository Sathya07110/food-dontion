import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import SidebarLayout from './components/SidebarLayout';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import FoodDonationFormPage from './pages/FoodDonationFormPage';
import DonationApprovalPage from './pages/DonationApprovalPage';
import FoodRequestPage from './pages/FoodRequestPage';
import FoodAllocationPage from './pages/FoodAllocationPage';
import LogisticsPage from './pages/LogisticsPage';
import DonationHistoryPage from './pages/DonationHistoryPage';
import MastersPage from './pages/MastersPage';
import ReportsPage from './pages/ReportsPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F5] text-[#238636] font-semibold">
        Loading FoodLoop...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/app/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />

            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <SidebarLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />

              <Route
                path="donate"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Donor']}>
                    <FoodDonationFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="approvals"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <DonationApprovalPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="request-food"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'NGO']}>
                    <FoodRequestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="allocations"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <FoodAllocationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="pickups"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Volunteer']}>
                    <LogisticsPage mode="pickup" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="deliveries"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Volunteer']}>
                    <LogisticsPage mode="delivery" />
                  </ProtectedRoute>
                }
              />
              <Route path="history" element={<DonationHistoryPage />} />

              <Route
                path="masters/users"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <MastersPage type="users" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="masters/donors"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <MastersPage type="donors" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="masters/ngos"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <MastersPage type="ngos" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="masters/volunteers"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Volunteer']}>
                    <MastersPage type="volunteers" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="masters/categories"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <MastersPage type="categories" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="masters/locations"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <MastersPage type="locations" />
                  </ProtectedRoute>
                }
              />

              <Route
                path="reports"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Donor', 'NGO']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

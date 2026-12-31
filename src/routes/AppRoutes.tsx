import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../components/layout/AppLayout';
import { LandingPage } from '../pages/public/LandingPage';
import { PublicVerifyPage } from '../pages/public/PublicVerifyPage';
import { NotFoundPage } from '../pages/public/NotFoundPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { UserManagementPage } from '../pages/admin/UserManagementPage';
import { ManufacturerDashboard } from '../pages/manufacturer/ManufacturerDashboard';
import { ProductRegistrationPage } from '../pages/manufacturer/ProductRegistrationPage';
import { CustomerDashboard } from '../pages/customer/CustomerDashboard';
import { MyProductsPage } from '../pages/customer/MyProductsPage';
import { OwnershipTransferPage } from '../pages/customer/OwnershipTransferPage';
import { ServiceDashboard } from '../pages/service/ServiceDashboard';
import { ServiceManagementPage } from '../pages/service/ServiceManagementPage';
import { ProductListPage } from '../pages/shared/ProductListPage';
import { ProductDetailsPage } from '../pages/shared/ProductDetailsPage';
import { QRCodeDetailsPage } from '../pages/shared/QRCodeDetailsPage';
import { ServiceHistoryPage } from '../pages/shared/ServiceHistoryPage';
import { WarrantyManagementPage } from '../pages/shared/WarrantyManagementPage';
import { NotificationsPage } from '../pages/shared/NotificationsPage';
import { ProfileSettingsPage } from '../pages/shared/ProfileSettingsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify" element={<PublicVerifyPage />} />
        <Route path="/verify/:productId" element={<PublicVerifyPage />} />

        {/* Authenticated Enterprise Workspace */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/manufacturer" element={<ManufacturerDashboard />} />
          <Route path="/customer" element={<CustomerDashboard />} />
          <Route path="/service" element={<ServiceDashboard />} />
          <Route path="/service/manage" element={<ServiceManagementPage />} />

          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/register" element={<ProductRegistrationPage />} />
          <Route path="/products/:productId" element={<ProductDetailsPage />} />
          <Route path="/products/:productId/qr" element={<QRCodeDetailsPage />} />

          <Route path="/my-products" element={<MyProductsPage />} />
          <Route path="/transfers" element={<OwnershipTransferPage />} />
          <Route path="/warranties" element={<WarrantyManagementPage />} />
          <Route path="/service-history" element={<ServiceHistoryPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfileSettingsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

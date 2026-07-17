import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { Layout } from '../components/Layout';
import { Login } from '../pages/Login';
import { SignUp } from '../pages/SignUp';
import { Dashboard } from '../pages/Dashboard';
import { Units } from '../pages/Units';
import { RentTracker } from '../pages/RentTracker';
import { Tenants } from '../pages/Tenants';
import { Dues } from '../pages/Dues';
import { Revenue } from '../pages/Revenue';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      
      {/* Protected Routes Guard */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/units" element={<Units />} />
          <Route path="/rent" element={<RentTracker />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/tenants/:id" element={<Tenants />} />
          <Route path="/dues" element={<Dues />} />
          <Route path="/revenue" element={<Revenue />} />
        </Route>
      </Route>
      
      {/* Redirect Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

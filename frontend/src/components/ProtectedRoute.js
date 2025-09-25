import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ProtectedRoute = ({ children }) => {
  const { token } = useApp();
  const location = useLocation();
  const hasToken = Boolean(token || (typeof window !== 'undefined' && localStorage.getItem('token')));
  if (!hasToken) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
};

export default ProtectedRoute;



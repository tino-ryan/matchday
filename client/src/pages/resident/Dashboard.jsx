// client/src/pages/resident/Dashboard.jsx
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '../../services/authService';
import { useNavigate } from 'react-router-dom';

export default function ResidentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Resident Dashboard</h1>
      <p>Welcome, {user?.first_name}!</p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
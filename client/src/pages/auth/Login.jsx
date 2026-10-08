// client/src/pages/auth/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  loginWithEmail, 
  loginWithGoogle, 
  resetPassword,
  getSavedEmail 
} from '../../services/authService';
import { useAuth } from '@/context/AuthContext';
import GoogleButton from '../../components/auth/GoogleButton';
import styles from './Login.module.css';

export default function Login({ onSwitchToSignup }) {
  
}
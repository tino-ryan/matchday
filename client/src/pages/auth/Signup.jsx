// client/src/pages/auth/Signup.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signupWithEmail, signupWithGoogle } from '../../services/authService';
import { useAuth } from '@/context/AuthContext';
import GoogleButton from '../../components/auth/GoogleButton';
import styles from './Login.module.css';

export default function Signup({ onSwitchToLogin }) {
  
  
}
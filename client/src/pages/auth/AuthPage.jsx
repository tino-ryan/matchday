// ============================================================================
// FIXED AUTH PAGE - Prevents Redirect Loop
// client/src/pages/auth/AuthPage.jsx
// ============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  loginWithEmail, 
  loginWithGoogle, 
  signupWithEmail,
  signupWithGoogle,
  resetPassword,
  getSavedEmail 
} from '../../services/authService';
import { useAuth } from '@/context/AuthContext';
import StatusScreen from '@/components/StatusScreen';
import styles from './AuthPage.module.css';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser, isAuthenticated, setIsAuthenticated, loading } = useAuth();
  const hasRedirected = useRef(false);
  const hasInitialized = useRef(false);
  
  const [isFlipped, setIsFlipped] = useState(false);
  const [showLogo, setShowLogo] = useState(false);
  const [showTagline, setShowTagline] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  
  // Status screen state
  const [showStatus, setShowStatus] = useState(null);
  const [statusData, setStatusData] = useState(null);
  
  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  
  // Signup state
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);

  // ONE-TIME AUTH CHECK - Redirect if already authenticated
  useEffect(() => {
    // Skip if we've already checked or are still loading
    if (hasInitialized.current || loading) {
      return;
    }

    hasInitialized.current = true;

    // Redirect authenticated users away from login page
    if (isAuthenticated && user) {
      console.log('✅ Already authenticated, redirecting from login page...');
      hasRedirected.current = true;
      navigateByRole(user);
    } else {
      console.log('ℹ️ Not authenticated, showing login form');
    }
  }, [loading, isAuthenticated, user, navigate]);

  // UI Animation effects - separate from auth logic
  useEffect(() => {
    const savedEmail = getSavedEmail();
    if (savedEmail) {
      setLoginEmail(savedEmail);
      setRememberMe(true);
    }

    setTimeout(() => setShowLogo(true), 300);
    setTimeout(() => setShowTagline(true), 2500);
    setTimeout(() => setShowForm(true), 4500);
  }, []);

  const navigateByRole = (userData) => {
    const { role, status, first_name } = userData;
    
    if (status === 'blocked') {
      setShowStatus('blocked');
      setStatusData({ userName: first_name });
      return;
    }

    if ((role === 'admin' || role === 'facility-staff') && status === 'pending') {
      setShowStatus('pending');
      setStatusData({ 
        userName: first_name,
        onContinue: () => navigate(`/resident?first_name=${encodeURIComponent(first_name)}`)
      });
      return;
    }

    // Navigate based on role
    const routes = {
      'admin': `/admin?first_name=${encodeURIComponent(first_name)}`,
      'facility-staff': `/staff?first_name=${encodeURIComponent(first_name)}`,
      'resident': `/resident?first_name=${encodeURIComponent(first_name)}`
    };

    const destination = routes[role] || '/';
    console.log('🧭 Navigating to:', destination);
    navigate(destination, { replace: true });
  };

  // LOGIN HANDLERS
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLoginError('');
    
    if (!loginEmail || !loginPassword) {
      setLoginError('Please enter both email and password');
      return;
    }

    setLoginLoading(true);
    const result = await loginWithEmail(loginEmail, loginPassword, rememberMe);
    setLoginLoading(false);

    if (result.success) {
      setUser(result.user);
      setIsAuthenticated(true);
      setFadeOut(true);
      setTimeout(() => {
        navigateByRole(result.user);
      }, 800);
    } else {
      setLoginError(result.error);
    }
  };

  const handleGoogleLogin = async () => {
    setLoginError('');
    setLoginLoading(true);
    const result = await loginWithGoogle();
    setLoginLoading(false);

    if (result.success) {
      setUser(result.user);
      setIsAuthenticated(true);
      setFadeOut(true);
      setTimeout(() => {
        navigateByRole(result.user);
      }, 800);
    } else {
      if (result.needsSignup) {
        setLoginError('No account found. Please sign up first.');
        setIsFlipped(true);
      } else {
        setLoginError(result.error);
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!loginEmail) {
      setLoginError('Please enter your email address');
      return;
    }

    setLoginError('');
    setLoginLoading(true);
    const result = await resetPassword(loginEmail);
    setLoginLoading(false);

    if (result.success) {
      setShowStatus('success');
      setStatusData({
        title: 'Password Reset Email Sent',
        message: 'Check your inbox for instructions to reset your password.',
        onContinue: () => setShowStatus(null)
      });
    } else {
      setLoginError(result.error);
    }
  };

  // SIGNUP HANDLERS
  const handleSignupChange = (e) => {
    setSignupData({
      ...signupData,
      [e.target.name]: e.target.value
    });
  };

  const validateSignupForm = () => {
    const { firstName, lastName, email, password, confirmPassword, role } = signupData;
    
    if (!firstName || !lastName || !email || !password || !role) {
      setSignupError('Please fill in all fields');
      return false;
    }

    if (password !== confirmPassword) {
      setSignupError('Passwords do not match');
      return false;
    }

    if (password.length < 6) {
      setSignupError('Password must be at least 6 characters');
      return false;
    }

    return true;
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupError('');
    
    if (!validateSignupForm()) return;

    setSignupLoading(true);
    const result = await signupWithEmail(signupData);
    setSignupLoading(false);

    if (result.success) {
      setUser(result.user);
      setIsAuthenticated(true);
      setFadeOut(true);
      
      setTimeout(() => {
        navigateByRole(result.user);
      }, 800);
    } else {
      if (result.error.includes('already exists')) {
        setSignupError('User already exists. Please log in instead.');
      } else {
        setSignupError(result.error);
      }
    }
  };

  const handleGoogleSignup = async () => {
    setSignupError('');
    
    const { firstName, lastName, role } = signupData;
    
    if (!firstName || !lastName || !role) {
      setSignupError('Please fill in your name and select a role before continuing with Google');
      return;
    }

    setSignupLoading(true);
    const result = await signupWithGoogle({ firstName, lastName, role });
    setSignupLoading(false);

    if (result.success) {
      setUser(result.user);
      setIsAuthenticated(true);
      setFadeOut(true);
      
      setTimeout(() => {
        navigateByRole(result.user);
      }, 800);
    } else {
      if (result.error.includes('already exists')) {
        setSignupError('User already exists. Please log in instead.');
      } else {
        setSignupError(result.error);
      }
    }
  };

  // Show status screen if needed
  if (showStatus) {
    return (
      <StatusScreen 
        type={showStatus}
        userName={statusData?.userName}
        title={statusData?.title}
        message={statusData?.message}
        onContinue={statusData?.onContinue}
      />
    );
  }

  // Show loading only during initial auth check
  if (loading && !hasInitialized.current) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#000',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #effe6d',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <div style={{
          color: '#effe6d',
          fontSize: '2rem',
          fontWeight: 'bold'
        }}>
          Checking authentication...
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // If authenticated, don't show login form (will redirect via useEffect)
  if (isAuthenticated && user && !fadeOut) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#000',
        color: '#effe6d',
        fontSize: '1.5rem'
      }}>
        Redirecting to dashboard...
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${fadeOut ? styles.fadeOut : ''}`}>
      {/* Base blurred background */}
      <div 
        className={styles.bgBlur}
        style={{
          backgroundImage: `url('/images/welcome_bg.jpg')`
        }}
      />

      {/* Dynamic overlay image */}
      <img 
        src={`/images/${isFlipped ? 'sport_bgrd' : 'plays_loginsignup'}.PNG`} 
        className={styles.overlayImg} 
        alt="overlay"
        style={{ 
          opacity: isFlipped ? 0.5 : 0.3,
          transition: 'opacity 0.8s ease-in-out'
        }}
      />

      {/* Optional: Extra sport_bgrd overlay on signup */}
      {isFlipped && (
        <div 
          className={styles.sportOverlay}
          style={{
            backgroundImage: `url('/images/sport_bgrd.jpg')`
          }}
        />
      )}
      
      {/* Animated Logo Header */}
      <div
        className={styles.logoContainer}
        style={{
          visibility: showLogo ? 'visible' : 'hidden',
          opacity: showForm ? 0 : 1,
        }}
      >
        <h1 className={`${styles.logo} ${showLogo ? styles.logoBounce : ''}`}>
          MatchDay
        </h1>
        <p className={`${styles.tagline} ${showTagline ? styles.taglineFade : ''}`}>
          plan your play
        </p>
      </div>

      {/* Logo Image */}
      {showForm && (
        <div className={`${styles.logoImage} ${styles.formSlide}`}>
          <img 
            src="/images/matchday_logo.png" 
            alt="MatchDay Logo" 
          />
        </div>
      )}

      {/* 3D Flip Card Container */}
      {showForm && (
        <div className={`${styles.authPerspective} ${styles.formSlide}`}>
          <div className={`${styles.authContainer} ${isFlipped ? styles.flipped : ''}`}>
            
            {/* LOGIN CARD (FRONT) */}
            <div className={`${styles.cardFront} ${styles.authCard}`}>
              <h2 className={styles.title}>Welcome Back</h2>
              
              {loginError && <div className={styles.error}>{loginError}</div>}
              
              <form onSubmit={handleLoginSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Email</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter your email"
                    className={styles.input}
                    autoComplete="email"
                    disabled={loginLoading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Password</label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={styles.input}
                    autoComplete="current-password"
                    disabled={loginLoading}
                  />
                </div>

                <div className={styles.formOptions}>
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={loginLoading}
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className={styles.forgotPassword}
                    disabled={loginLoading}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={loginLoading}
                >
                  {loginLoading ? 'Logging in...' : 'Log In'}
                </button>
              </form>

              <div className={styles.divider}>
                <span>OR</span>
              </div>

              <button
                onClick={handleGoogleLogin}
                className={styles.googleButton}
                disabled={loginLoading}
              >
                <svg width="20" height="20" viewBox="0 0 20 20">
                  <path fill="#4285F4" d="M19.6 10.23c0-.82-.1-1.42-.25-2.05H10v3.72h5.5c-.15.96-.74 2.31-2.04 3.22v2.45h3.16c1.89-1.73 2.98-4.3 2.98-7.34z"/>
                  <path fill="#34A853" d="M13.46 15.13c-.83.59-1.96 1-3.46 1-2.64 0-4.88-1.74-5.68-4.15H1.07v2.52C2.72 17.75 6.09 20 10 20c2.7 0 4.96-.89 6.62-2.42l-3.16-2.45z"/>
                  <path fill="#FBBC05" d="M3.99 10c0-.69.12-1.35.32-1.97V5.51H1.07A9.973 9.973 0 000 10c0 1.61.39 3.14 1.07 4.49l3.24-2.52c-.2-.62-.32-1.28-.32-1.97z"/>
                  <path fill="#EA4335" d="M10 3.88c1.88 0 3.13.81 3.85 1.48l2.84-2.76C14.96.99 12.7 0 10 0 6.09 0 2.72 2.25 1.07 5.51l3.24 2.52C5.12 5.62 7.36 3.88 10 3.88z"/>
                </svg>
                Continue with Google
              </button>

              <p className={styles.switchText}>
                Don't have an account?{' '}
                <button
                  onClick={() => setIsFlipped(true)}
                  className={styles.switchButton}
                  disabled={loginLoading}
                >
                  Sign Up
                </button>
              </p>
            </div>

            {/* SIGNUP CARD (BACK) */}
            <div className={`${styles.cardBack} ${styles.authCard}`}>
              <h2 className={styles.title}>Create Account</h2>
              
              {signupError && <div className={styles.error}>{signupError}</div>}
              
              <form onSubmit={handleSignupSubmit} className={styles.form}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={signupData.firstName}
                      onChange={handleSignupChange}
                      placeholder="First Name"
                      className={styles.input}
                      disabled={signupLoading}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={signupData.lastName}
                      onChange={handleSignupChange}
                      placeholder="Last Name"
                      className={styles.input}
                      disabled={signupLoading}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={signupData.email}
                    onChange={handleSignupChange}
                    placeholder="Enter your email"
                    className={styles.input}
                    autoComplete="email"
                    disabled={signupLoading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={signupData.password}
                    onChange={handleSignupChange}
                    placeholder="Min 6 characters"
                    className={styles.input}
                    autoComplete="new-password"
                    disabled={signupLoading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={signupData.confirmPassword}
                    onChange={handleSignupChange}
                    placeholder="Confirm password"
                    className={styles.input}
                    autoComplete="new-password"
                    disabled={signupLoading}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Role</label>
                  <select
                    name="role"
                    value={signupData.role}
                    onChange={handleSignupChange}
                    className={styles.select}
                    disabled={signupLoading}
                  >
                    <option value="">Select your role</option>
                    <option value="admin">Admin</option>
                    <option value="facility-staff">Facility Staff</option>
                    <option value="resident">Resident</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={signupLoading}
                >
                  {signupLoading ? 'Creating account...' : 'Sign Up'}
                </button>
              </form>

              <div className={styles.divider}>
                <span>OR</span>
              </div>

              <button
                onClick={handleGoogleSignup}
                className={styles.googleButton}
                disabled={signupLoading}
              >
                <svg width="20" height="20" viewBox="0 0 20 20">
                  <path fill="#4285F4" d="M19.6 10.23c0-.82-.1-1.42-.25-2.05H10v3.72h5.5c-.15.96-.74 2.31-2.04 3.22v2.45h3.16c1.89-1.73 2.98-4.3 2.98-7.34z"/>
                  <path fill="#34A853" d="M13.46 15.13c-.83.59-1.96 1-3.46 1-2.64 0-4.88-1.74-5.68-4.15H1.07v2.52C2.72 17.75 6.09 20 10 20c2.7 0 4.96-.89 6.62-2.42l-3.16-2.45z"/>
                  <path fill="#FBBC05" d="M3.99 10c0-.69.12-1.35.32-1.97V5.51H1.07A9.973 9.973 0 000 10c0 1.61.39 3.14 1.07 4.49l3.24-2.52c-.2-.62-.32-1.28-.32-1.97z"/>
                  <path fill="#EA4335" d="M10 3.88c1.88 0 3.13.81 3.85 1.48l2.84-2.76C14.96.99 12.7 0 10 0 6.09 0 2.72 2.25 1.07 5.51l3.24 2.52C5.12 5.62 7.36 3.88 10 3.88z"/>
                </svg>
                Continue with Google
              </button>

              <p className={styles.switchText}>
                Already have an account?{' '}
                <button
                  onClick={() => setIsFlipped(false)}
                  className={styles.switchButton}
                  disabled={signupLoading}
                >
                  Log In
                </button>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
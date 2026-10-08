import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB_x1uvBqjrZXXz63K2JzwjuRilFpKAAys",
  authDomain: "sd-project-4e3f9.firebaseapp.com",
  projectId: "sd-project-4e3f9",
  storageBucket: "sd-project-4e3f9.appspot.com",
  messagingSenderId: "120329407460",
  appId: "1:120329407460:web:d755d1b7a34597908155f1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const setCookie = (name, value, days) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
};

const getCookie = (name) => {
  return document.cookie.split('; ').reduce((r, v) => {
    const parts = v.split('=');
    return parts[0] === name ? decodeURIComponent(parts[1]) : r;
  }, '');
};

export default function MatchDayAuth() {
  const [isFlipped, setIsFlipped] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showLogo, setShowLogo] = useState(false);
  const [showTagline, setShowTagline] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [signupFirstName, setSignupFirstName] = useState('');
  const [signupLastName, setSignupLastName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupRole, setSignupRole] = useState('');
  const navigate = useNavigate();


  useEffect(() => {
    const savedEmail = getCookie('rememberedEmail');
    if (savedEmail) {
      setLoginEmail(savedEmail);
      setRememberMe(true);
    }

    // Animation sequence - slower for better user experience
    setTimeout(() => setShowLogo(true), 300);
    setTimeout(() => setShowTagline(true), 2500);
    setTimeout(() => setShowForm(true), 4500);
  }, []);

  const handleUserAuth = async (user, isSignup = false) => {
    const uid = user.uid;
    
    try {
      const response = await fetch(`https://backend-k52m.onrender.com/users/${uid}`, {
        method: 'GET',
        mode: 'cors'
      });
      
      const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem('user_uid', user.uid);
        localStorage.setItem('first_name', data.first_name || user.displayName?.split(" ")[0] || 'User');
        localStorage.setItem('user_role', data.role);
        
        // Trigger fade out
        setFadeOut(true);
        
        setTimeout(() => {
          alert(`Welcome back, ${data.first_name}!`);
          
          if (data.role === "admin") {
            if (data.status === "pending") {
              alert("Your account is still pending approval.");
              navigate(`/resident?first_name=${encodeURIComponent(data.first_name)}`);
            } else if (data.status === "active") {
              navigate(`/admin?first_name=${encodeURIComponent(data.first_name)}`);
            } else if (data.status === "blocked") {
              alert("Your account has been blocked. Please contact support.");
            }
          } else if (data.role === "facility-staff") {
            if (data.status === "pending") {
              alert("Your account is still pending approval.");
              navigate(`/resident?first_name=${encodeURIComponent(data.first_name)}`);
            } else if (data.status === "blocked") {
              alert("Your account has been blocked. Please contact support.");
            } else if (data.status === "active") {
              navigate(`/staff?first_name=${encodeURIComponent(data.first_name)}`);
            }
          } else if (data.role === "resident") {
            if (data.status === "blocked") {
              alert("Your account has been blocked. Please contact support.");
            } else {
              navigate(`/resident?first_name=${encodeURIComponent(data.first_name)}`);
            }
          }
        }, 800);
      } else {
        alert("User not found in database. Please complete signup.");
        if (!isSignup) {
          setIsFlipped(true);
        }
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Network error: " + error.message);
    }
  };

  const loginWithEmail = async (e) => {
    e.preventDefault();
    
    if (!loginEmail || !loginPassword) {
      alert("Please enter both email and password");
      return;
    }

    try {
      const result = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      
      if (rememberMe) {
        setCookie('rememberedEmail', loginEmail, 30);
      } else {
        setCookie('rememberedEmail', '', -1);
      }
      
      await handleUserAuth(result.user);
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed: " + error.message);
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      await handleUserAuth(result.user);
    } catch (error) {
      console.error("Google login error:", error);
      alert("Google login failed: " + error.message);
    }
  };

  const signupWithEmail = async (e) => {
    e.preventDefault();
    
    if (!signupFirstName || !signupLastName || !signupEmail || !signupPassword || !signupRole) {
      alert("Please fill in all fields");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (signupPassword.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, signupEmail, signupPassword);
      const uid = result.user.uid;

      const response = await fetch('https://backend-k52m.onrender.com/users', {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          uid, 
          role: signupRole, 
          first_name: signupFirstName, 
          last_name: signupLastName 
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setFadeOut(true);
        
        setTimeout(() => {
          alert(`Welcome, ${signupFirstName}! Your account has been created.`);
          
          if (signupRole === "admin" || signupRole === "facility-staff") {
            alert("Your account is pending approval.");
          }
          
          window.location.href = `dashboard.html?firstname=${encodeURIComponent(signupFirstName)}`;
        }, 800);
      } else {
        if (data.error && data.error.includes("User already exists")) {
          alert("User already exists. Please log in instead.");
          setIsFlipped(false);
        } else {
          alert("Error saving user: " + (data.error || "Unknown error"));
        }
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Signup failed: " + error.message);
    }
  };

  const signupWithGoogle = async () => {
    if (!signupFirstName || !signupLastName || !signupRole) {
      alert("Please fill in your name and select a role before continuing with Google");
      return;
    }

    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      const uid = result.user.uid;

      const response = await fetch('https://backend-k52m.onrender.com/users', {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          uid, 
          role: signupRole, 
          first_name: signupFirstName, 
          last_name: signupLastName 
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setFadeOut(true);
        
        setTimeout(() => {
          alert(`Welcome, ${signupFirstName}!`);
          
          if (signupRole === "admin" || signupRole === "facility-staff") {
            alert("Your account is pending approval.");
          }
          
          window.location.href = `dashboard.html?firstname=${encodeURIComponent(signupFirstName)}`;
        }, 800);
      } else {
        if (data.error && data.error.includes("User already exists")) {
          alert("User already exists. Please log in instead.");
          setIsFlipped(false);
        } else {
          alert("Error saving user: " + (data.error || "Unknown error"));
        }
      }
    } catch (error) {
      console.error("Google signup error:", error);
      alert("Google signup failed: " + error.message);
    }
  };

  const forgotPassword = async () => {
    if (!loginEmail) {
      alert("Please enter your email address");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, loginEmail);
      alert("Password reset email sent! Check your inbox.");
    } catch (error) {
      console.error("Password reset error:", error);
      alert("Failed to send reset email: " + error.message);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center relative overflow-hidden transition-opacity duration-1000 ${fadeOut ? 'opacity-0 bg-black' : 'opacity-100'}`}>
      <style>{`
        @font-face {
          font-family: 'MyFont';
          src: url('fonts/Avega-Italic.otf') format('opentype');
        }
        
        body {
          margin: 0;
          background: #000;
        }
        
        .bg-blur {
          position: fixed;
          top: -10px;
          left: -20px;
          right: -60px;
          bottom: -10px;
          background-image: url('/images/${isFlipped ? 'sport_bgrd' : 'welcome_bg'}.jpg');
          background-size: cover;
          background-position: center;
          filter: blur(5px);
          z-index: 0;
          transition: background-image 0.8s ease-in-out;
        }
        
        .overlay-img {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.3;
          z-index: 1;
          transition: opacity 0.8s ease-in-out;
        }
        
        .logo-bounce {
          animation: logoDrop 1s cubic-bezier(0.36, 0, 0.66, -0.56) forwards,
                     logoSettle 0.4s 1s ease-out forwards;
        }
        
        @keyframes logoDrop {
          0% {
            transform: translateY(-200vh) scale(0.5) rotateX(30deg);
            opacity: 0;
          }
          70% {
            transform: translateY(0) scale(1.1) rotateX(0deg);
            opacity: 1;
          }
          85% {
            transform: translateY(-20px) scale(0.95);
          }
          100% {
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes logoSettle {
          0% {
            text-shadow: 
              3px 3px 6px rgba(0,0,0,0.5),
              0 0 20px rgba(239, 254, 109, 0.3);
          }
          100% {
            text-shadow: 
              3px 3px 6px rgba(0,0,0,0.5),
              0 0 40px rgba(239, 254, 109, 0.6),
              0 0 60px rgba(239, 254, 109, 0.4),
              0 0 80px rgba(239, 254, 109, 0.2);
          }
        }
        
        .tagline-fade {
          animation: taglineFade 0.6s ease-out forwards;
        }
        
        @keyframes taglineFade {
          from {
            opacity: 0;
            transform: translateY(-20px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .form-slide {
          animation: formSlide 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        
        @keyframes formSlide {
          from {
            opacity: 0;
            transform: translateY(100px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .auth-perspective {
          perspective: 1500px;
        }
        
        .auth-container {
          transform-style: preserve-3d;
          transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1);
        }
        
        .auth-container.flipped {
          transform: rotateY(180deg);
        }
        
        .auth-card {
          backface-visibility: hidden;
        }
        
        .auth-card.back {
          transform: rotateY(180deg);
        }
        
        .logo-3d {
          text-shadow: 
            3px 3px 6px rgba(0,0,0,0.5),
            0 0 40px rgba(239, 254, 109, 0.6),
            0 0 60px rgba(239, 254, 109, 0.4),
            0 0 80px rgba(239, 254, 109, 0.2),
            5px 5px 0px rgba(239, 254, 109, 0.3),
            10px 10px 0px rgba(239, 254, 109, 0.2),
            15px 15px 0px rgba(239, 254, 109, 0.1);
        }
      `}</style>
      
      <div className="bg-blur" />
      <img 
        src={`/images/${isFlipped ? 'sport_bgrd' : 'plays_loginsignup'}.PNG`} 
        className="overlay-img" 
        alt="overlay"
        style={{ opacity: isFlipped ? 0.5 : 0.3 }}
      />
      
      {/* Animated Logo Header */}
      <div
            className="fixed top-1/2 left-1/2 z-20 text-center transform -translate-x-1/2 -translate-y-1/2"
            style={{
                visibility: showLogo ? 'visible' : 'hidden',
                opacity: showForm ? 0 : 1,
                transition: 'opacity 0.8s ease',
            }}
            >
            <h1
                className={`text-7xl md:text-8xl lg:text-9xl font-bold text-[#effe6d] logo-3d ${
                showLogo ? 'logo-bounce' : ''
                }`}
                style={{ fontFamily: 'MyFont, sans-serif' }}
            >
                MatchDay
            </h1>
            <p
                className={`text-2xl md:text-3xl text-[#6e7aff] mt-2 ${
                showTagline ? 'tagline-fade' : 'opacity-0'
                }`}
                style={{
                fontFamily: 'MyFont, sans-serif',
                textShadow:
                    '2px 2px 4px rgba(0,0,0,0.5), 0 0 20px rgba(110, 122, 255, 0.5)',
                }}
            >
                plan your play
            </p>
            </div>


      {/* Logo Image */}
      {showForm && (
        <div className="fixed top-4 left-4 z-20 form-slide">
          <img 
            src="/images/matchday_logo.png" 
            alt="MatchDay Logo" 
            className="h-12 md:h-16 w-auto"
          />
        </div>
      )}

      {/* Auth Container */}
      <div className={`auth-perspective z-10 ${showForm ? 'form-slide' : 'opacity-0'}`}>
        <div className={`auth-container w-[90vw] max-w-[400px] min-h-[480px] relative ${isFlipped ? 'flipped' : ''}`}>
          
          {/* Login Card (Front) */}
          <div className="auth-card absolute w-full bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl p-8">
            <h2 className="text-3xl font-bold text-[#025036] mb-6 text-center">Welcome Back</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[#025036] font-semibold mb-1 text-sm">Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && loginWithEmail(e)}
                  placeholder="Enter your email"
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-[#025036] font-semibold mb-1 text-sm">Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && loginWithEmail(e)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  autoComplete="current-password"
                />
              </div>

              <div className="flex justify-between items-center text-xs">
                <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={forgotPassword}
                  className="text-[#025036] font-semibold hover:text-[#6e7aff] transition"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                onClick={(e) => loginWithEmail(e)}
                className="w-full bg-[#025036] text-white py-3 rounded-lg font-bold hover:bg-[#013d2a] transition transform hover:-translate-y-0.5 hover:shadow-lg"
              >
                Log In
              </button>
            </div>

            <div className="relative text-center my-4 text-gray-500 text-sm">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <span className="relative bg-white px-3">OR</span>
            </div>

            <button
              onClick={loginWithGoogle}
              className="w-full bg-white border-2 border-gray-300 py-3 rounded-lg font-bold hover:border-[#025036] transition transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center gap-2 text-sm"
            >
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path fill="#4285F4" d="M19.6 10.23c0-.82-.1-1.42-.25-2.05H10v3.72h5.5c-.15.96-.74 2.31-2.04 3.22v2.45h3.16c1.89-1.73 2.98-4.3 2.98-7.34z"/>
                <path fill="#34A853" d="M13.46 15.13c-.83.59-1.96 1-3.46 1-2.64 0-4.88-1.74-5.68-4.15H1.07v2.52C2.72 17.75 6.09 20 10 20c2.7 0 4.96-.89 6.62-2.42l-3.16-2.45z"/>
                <path fill="#FBBC05" d="M3.99 10c0-.69.12-1.35.32-1.97V5.51H1.07A9.973 9.973 0 000 10c0 1.61.39 3.14 1.07 4.49l3.24-2.52c-.2-.62-.32-1.28-.32-1.97z"/>
                <path fill="#EA4335" d="M10 3.88c1.88 0 3.13.81 3.85 1.48l2.84-2.76C14.96.99 12.7 0 10 0 6.09 0 2.72 2.25 1.07 5.51l3.24 2.52C5.12 5.62 7.36 3.88 10 3.88z"/>
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-gray-600 mt-4 text-sm">
              Don't have an account?{' '}
              <button
                onClick={() => setIsFlipped(true)}
                className="text-[#025036] font-bold hover:text-[#6e7aff] transition"
              >
                Sign Up
              </button>
            </p>
          </div>

          {/* Signup Card (Back) */}
          <div className="auth-card back absolute w-full bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl p-8 overflow-y-auto max-h-[85vh]">
            <h2 className="text-3xl font-bold text-[#025036] mb-6 text-center">Create Account</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#025036] font-semibold mb-1 text-sm">First Name</label>
                  <input
                    type="text"
                    value={signupFirstName}
                    onChange={(e) => setSignupFirstName(e.target.value)}
                    placeholder="First Name"
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[#025036] font-semibold mb-1 text-sm">Last Name</label>
                  <input
                    type="text"
                    value={signupLastName}
                    onChange={(e) => setSignupLastName(e.target.value)}
                    placeholder="Last Name"
                    className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#025036] font-semibold mb-1 text-sm">Email</label>
                <input
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-[#025036] font-semibold mb-1 text-sm">Password</label>
                <input
                  type="password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label className="block text-[#025036] font-semibold mb-1 text-sm">Confirm Password</label>
                <input
                  type="password"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && signupWithEmail(e)}
                  placeholder="Confirm password"
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label className="block text-[#025036] font-semibold mb-1 text-sm">Role</label>
                <select
                  value={signupRole}
                  onChange={(e) => setSignupRole(e.target.value)}
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#025036] focus:outline-none transition text-sm"
                >
                  <option value="">Select your role</option>
                  <option value="admin">Admin</option>
                  <option value="facility-staff">Facility Staff</option>
                  <option value="resident">Resident</option>
                </select>
              </div>

              <button
                onClick={(e) => signupWithEmail(e)}
                className="w-full bg-[#025036] text-white py-3 rounded-lg font-bold hover:bg-[#013d2a] transition transform hover:-translate-y-0.5 hover:shadow-lg"
              >
                Sign Up
              </button>
            </div>

            <div className="relative text-center my-4 text-gray-500 text-sm">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <span className="relative bg-white px-3">OR</span>
            </div>

            <button
              onClick={signupWithGoogle}
              className="w-full bg-white border-2 border-gray-300 py-3 rounded-lg font-bold hover:border-[#025036] transition transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center gap-2 text-sm"
            >
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path fill="#4285F4" d="M19.6 10.23c0-.82-.1-1.42-.25-2.05H10v3.72h5.5c-.15.96-.74 2.31-2.04 3.22v2.45h3.16c1.89-1.73 2.98-4.3 2.98-7.34z"/>
                <path fill="#34A853" d="M13.46 15.13c-.83.59-1.96 1-3.46 1-2.64 0-4.88-1.74-5.68-4.15H1.07v2.52C2.72 17.75 6.09 20 10 20c2.7 0 4.96-.89 6.62-2.42l-3.16-2.45z"/>
                <path fill="#FBBC05" d="M3.99 10c0-.69.12-1.35.32-1.97V5.51H1.07A9.973 9.973 0 000 10c0 1.61.39 3.14 1.07 4.49l3.24-2.52c-.2-.62-.32-1.28-.32-1.97z"/>
                <path fill="#EA4335" d="M10 3.88c1.88 0 3.13.81 3.85 1.48l2.84-2.76C14.96.99 12.7 0 10 0 6.09 0 2.72 2.25 1.07 5.51l3.24 2.52C5.12 5.62 7.36 3.88 10 3.88z"/>
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-gray-600 mt-4 text-sm">
              Already have an account?{' '}
              <button
                onClick={() => setIsFlipped(false)}
                className="text-[#025036] font-bold hover:text-[#6e7aff] transition"
              >
                Log In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
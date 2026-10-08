# MatchDay v2 - Complete Setup Guide

## 🚀 Quick Start

### 1. Project Structure Setup

```bash
# Create the monorepo structure
mkdir matchday-v2
cd matchday-v2

# Initialize root package.json
npm init -y

# Create client and server folders
mkdir client server
```

### 2. Client Setup (Frontend)

```bash
cd client

# Initialize Vite + React project
npm create vite@latest . -- --template react

# Install dependencies
npm install

# Install additional packages
npm install react-router-dom axios firebase

# Install dev dependencies
npm install -D @vitejs/plugin-react

# Create folder structure
mkdir -p src/{pages/{auth,admin,staff,resident},components/{auth,layout,common},context,services,hooks,routes,styles,utils}
```

### 3. Environment Variables

Create `client/.env` file (copy from `.env.example`):

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. File Placement

Place all the created files in their respective locations:

```
MATCHDAY/
│
├── client/
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package.json
|   |--jsconfig.json
│   │
│   ├── public/
│   │   ├── images/
│   │   │   ├── welcome_bg.jpg
│   │   │   ├── sport_bgrd.jpg
│   │   │   ├── plays_loginsignup.PNG
│   │   │   └── matchday_logo.png
│   │   └── fonts/
│   │       └── Avega-Italic.otf
│   │
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       │
│       ├── pages/
│       │   ├── auth/
│       │   │   ├── AuthPage.jsx
│       │   │   └── AuthPage.module.css
│       │   │
│       │   ├── admin/
│       │   │   └── Dashboard.jsx
│       │   ├── staff/
│       │   │   └── Dashboard.jsx
│       │   └── resident/
│       │       └── Dashboard.jsx
│       │
│       ├── components/
│       │   ├── StatusScreen.jsx
│       │   └── StatusScreen.module.css
│       │
│       │   ├── auth/
│       │   │   ├── GoogleButton.jsx
│       │   │   └── GoogleButton.module.css
│       │
│       │   ├── common/
│       │   │   └── (shared UI components here)
│       │
│       │   └── layout/
│       │       └── (Navbar, Sidebar, Layout wrappers)
│       │
│       ├── context/
│       │   └── AuthContext.jsx
│       │
│       ├── services/
│       │   ├── firebase.js
│       │   ├── authService.js
│       │   └── api.js
│       │
│       ├── hooks/
│       │   └── (custom hooks like useAuth, useFetch)
│       │
│       ├── utils/
│       │   └── cookies.js
│       │
│       ├── routes/
│       │   ├── ProtectedRoute.jsx
│       │   └── RoleBasedRoute.jsx
│       │
│       └── styles/
│           ├── global.css
│           └── variables.css
│
└── server/
    └── (backend code here)

```

### 5. Dashboard Placeholders

Create these placeholder files:

```javascript
// client/src/pages/admin/Dashboard.jsx
export { default } from './Dashboard';

// client/src/pages/staff/Dashboard.jsx  
export { default } from './Dashboard';

// client/src/pages/resident/Dashboard.jsx
export { default } from './Dashboard';
```

### 6. Run the Application

```bash
cd client
npm run dev
```

Visit `http://localhost:5173`

## 🔧 Key Features Implemented

### ✅ Modular Architecture
- Separated concerns (services, components, pages, utils)
- Reusable components
- Clean folder structure

### ✅ Authentication System
- Email/Password login
- Google OAuth
- Password reset
- Remember me functionality
- Cookie-based session persistence
- Role-based access control

### ✅ State Management
- React Context for global auth state
- Local state for component-specific data

### ✅ Styling Strategy
- CSS Modules for component-specific styles
- Global CSS for base styles
- CSS Variables for consistent theming
- No style leakage between components

### ✅ Security
- Secure cookie handling
- Environment variables for sensitive data
- Protected routes
- Role-based route guards

### ✅ User Experience
- Smooth animations
- Loading states
- Error handling
- Responsive design
- Auto-redirect based on role

## 🎨 Styling System

### CSS Variables (variables.css)
All colors, spacing, fonts, and other design tokens are centralized.

```css
var(--primary-color)
var(--spacing-md)
var(--radius-lg)
var(--shadow-md)
```

### CSS Modules
Component-specific styles that don't leak:

```javascript
import styles from './Login.module.css';
<div className={styles.authCard}>...</div>
```

### Global Styles
Base resets, utility classes, and global animations.

## 🔐 Authentication Flow

### Login Flow
1. User enters email/password or uses Google
2. Firebase authenticates user
3. Backend API fetches user data (role, status)
4. Session saved to cookies (if remember me) and localStorage
5. User redirected based on role and status

### Signup Flow
1. User fills form and selects role
2. Firebase creates auth account
3. Backend API creates user record
4. Session saved
5. Pending approval if admin/staff

### Auto-Login
1. On app load, check for cookies
2. If found, fetch user data from backend
3. Restore session if valid
4. Redirect to appropriate dashboard

## 🛣️ Routing System

### Public Routes
- `/login` - Auth page (login/signup)
- `/` - Redirects to login

### Protected Routes
Requires authentication:
- `/admin` - Admin dashboard (admin only)
- `/staff` - Staff dashboard (staff only)
- `/resident` - Resident dashboard (all authenticated users)

### Route Guards
- **ProtectedRoute**: Checks if user is authenticated
- **RoleBasedRoute**: Checks if user has required role

## 📦 Dependencies

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.x",
    "axios": "^1.x",
    "firebase": "^10.x"
  }
}
```

## 🔄 Migration from Old Code

### What Changed?

**Before:**
- Single file with all logic
- Hardcoded API URLs
- No separation of concerns
- Global state in component
- Inline styles

**After:**
- Modular service layer
- Environment-based configuration
- Separated business logic from UI
- Context API for state management
- CSS Modules + Global styles

### Benefits:
✅ Easier to test
✅ Easier to maintain
✅ Easier to add features
✅ Better code reusability
✅ Improved performance
✅ Type-safe (ready for TypeScript)

## 🚧 Next Steps

1. **Backend Setup**
   - Create Express server with MVC structure
   - Set up Firebase Admin SDK
   - Create API endpoints

2. **Additional Features**
   - User profile page
   - Settings page
   - Notifications system

3. **Dashboard Development**
   - Build actual dashboard components
   - Add data fetching
   - Implement CRUD operations

4. **Testing**
   - Unit tests for services
   - Component tests
   - E2E tests

## 📝 Notes

- Replace placeholder images in `/public/images/`
- Add custom font file to `/public/fonts/`
- Update Firebase config in `.env`
- Update API base URL for production

## 🐛 Troubleshooting

### CORS Issues
Ensure backend allows requests from your frontend origin.

### Firebase Errors
Double-check Firebase config in `.env` file.

### Cookie Not Persisting
Check browser privacy settings and ensure HTTPS in production.

### Module Not Found
Run `npm install` in the client directory.

## 📚 Resources

- [React Router Documentation](https://reactrouter.com/)
- [Firebase Auth Documentation](https://firebase.google.com/docs/auth)
- [Axios Documentation](https://axios-http.com/)
- [CSS Modules Guide](https://github.com/css-modules/css-modules)
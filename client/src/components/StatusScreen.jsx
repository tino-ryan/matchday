// client/src/components/StatusScreen.jsx
import React from 'react';
import styles from './StatusScreen.module.css';

export default function StatusScreen({ 
  type = 'pending', // 'pending', 'blocked', 'success'
  title, 
  message, 
  userName,
  onContinue 
}) {
  const getIcon = () => {
    switch (type) {
      case 'pending':
        return (
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" strokeWidth="2"/>
            <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'blocked':
        return (
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" strokeWidth="2"/>
            <path d="M15 9l-6 6M9 9l6 6" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'success':
        return (
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" strokeWidth="2"/>
            <path d="M9 12l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`${styles.container} ${styles[type]}`}>
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          {getIcon()}
        </div>
        
        {userName && (
          <h1 className={styles.greeting}>Welcome, {userName}!</h1>
        )}
        
        <h2 className={styles.title}>
          {title || (type === 'pending' ? 'Account Pending Approval' : 
                     type === 'blocked' ? 'Account Blocked' : 'Success')}
        </h2>
        
        <p className={styles.message}>
          {message || (type === 'pending' 
            ? 'Your account is awaiting administrator approval. You\'ll receive an email once your account has been activated.' 
            : type === 'blocked'
            ? 'Your account has been blocked. Please contact support for assistance.'
            : 'Your action was completed successfully.')}
        </p>
        
        {onContinue && (
          <button onClick={onContinue} className={styles.button}>
            Continue to Dashboard
          </button>
        )}
      </div>
    </div>
  );
}
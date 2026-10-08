// ============================================================================
// EMAIL SERVICE - Using Nodemailer with Mailtrap
// server/services/emailService.js
// ============================================================================

const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  // For development: Mailtrap
  if (process.env.NODE_ENV === 'development' || process.env.USE_MAILTRAP === 'true') {
    return nodemailer.createTransporter({
      host: process.env.MAILTRAP_HOST || 'smtp.mailtrap.io',
      port: process.env.MAILTRAP_PORT || 2525,
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS
      }
    });
  }

  // For production: Real SMTP (Gmail, SendGrid, etc.)
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Email templates
const emailTemplates = {
  welcomeStaff: (data) => ({
    subject: `Welcome to MatchDay - ${data.first_name}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .badge { display: inline-block; padding: 8px 16px; background: #DBEAFE; color: #1E40AF; border-radius: 20px; font-weight: bold; margin: 10px 0; }
          .credentials { background: white; padding: 20px; border-left: 4px solid #3B82F6; margin: 20px 0; border-radius: 5px; }
          .button { display: inline-block; padding: 12px 30px; background: #3B82F6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #6B7280; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏆 Welcome to MatchDay!</h1>
          </div>
          <div class="content">
            <h2>Hello ${data.first_name} ${data.last_name},</h2>
            <p>Welcome to the MatchDay team! We're excited to have you on board as our new <strong>${data.position}</strong>.</p>
            
            <div class="badge">
              ${data.role === 'admin' ? '🛡️ Administrator' : '👔 Staff Member'} - Tier ${data.staffTier}
            </div>

            <div class="credentials">
              <h3>Your Login Credentials</h3>
              <p><strong>Email:</strong> ${data.email}</p>
              <p><strong>Temporary Password:</strong> <code>${data.tempPassword}</code></p>
              <p style="color: #DC2626; font-size: 14px;">⚠️ Please change your password after first login</p>
            </div>

            <a href="${process.env.APP_URL || 'http://localhost:5173'}/login" class="button">
              Login to Your Account
            </a>

            <h3>Your Details</h3>
            <ul>
              <li><strong>Staff ID:</strong> ${data.staff_id}</li>
              <li><strong>Department:</strong> ${data.department || 'Not assigned'}</li>
              <li><strong>Position:</strong> ${data.position}</li>
              <li><strong>Working Hours:</strong> ${data.workingHours?.start} - ${data.workingHours?.end}</li>
              ${data.assignedFacilities?.includes('all') 
                ? '<li><strong>Access:</strong> All Facilities</li>' 
                : `<li><strong>Assigned Facilities:</strong> ${data.assignedFacilities?.join(', ')}</li>`
              }
            </ul>

            <p>If you have any questions, please don't hesitate to reach out to your manager or the admin team.</p>
            
            <p>Best regards,<br><strong>The MatchDay Team</strong></p>
          </div>
          <div class="footer">
            <p>This email was sent by MatchDay Facility Management System</p>
            <p>© 2024 MatchDay. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to MatchDay!

Hello ${data.first_name} ${data.last_name},

Welcome to the MatchDay team! We're excited to have you on board as our new ${data.position}.

Your Login Credentials:
Email: ${data.email}
Temporary Password: ${data.tempPassword}

⚠️ Please change your password after first login

Staff ID: ${data.staff_id}
Department: ${data.department || 'Not assigned'}
Position: ${data.position}
Working Hours: ${data.workingHours?.start} - ${data.workingHours?.end}

Login at: ${process.env.APP_URL || 'http://localhost:5173'}/login

Best regards,
The MatchDay Team
    `
  }),

  passwordReset: (data) => ({
    subject: 'Password Reset Request - MatchDay',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #DC2626; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hello ${data.first_name},</h2>
            <p>We received a request to reset your password for your MatchDay account.</p>
            
            <a href="${data.resetLink}" class="button">Reset Your Password</a>
            
            <div class="warning">
              <p><strong>⚠️ Important:</strong></p>
              <ul>
                <li>This link will expire in 1 hour</li>
                <li>If you didn't request this, please ignore this email</li>
                <li>Never share this link with anyone</li>
              </ul>
            </div>

            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background: white; padding: 10px; border-radius: 5px;">${data.resetLink}</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Password Reset Request\n\nHello ${data.first_name},\n\nWe received a request to reset your password. Click the link below:\n\n${data.resetLink}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, please ignore this email.`
  }),

  statusUpdate: (data) => ({
    subject: `Account Status Update - ${data.status}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .content { background: #f9fafb; padding: 30px; border-radius: 10px; }
          .status-badge { display: inline-block; padding: 10px 20px; border-radius: 20px; font-weight: bold; margin: 15px 0; }
          .active { background: #DCFCE7; color: #16A34A; }
          .blocked { background: #FEE2E2; color: #DC2626; }
          .suspended { background: #FEF3C7; color: #CA8A04; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="content">
            <h2>Account Status Update</h2>
            <p>Hello ${data.first_name},</p>
            <p>Your MatchDay account status has been updated.</p>
            
            <div class="status-badge ${data.status}">
              Status: ${data.status.toUpperCase()}
            </div>

            ${data.status === 'blocked' ? '<p style="color: #DC2626;">Your account has been blocked. Please contact support if you believe this is an error.</p>' : ''}
            ${data.status === 'active' ? '<p style="color: #16A34A;">Your account is now active and you can access all features.</p>' : ''}
            
            <p>If you have any questions, please contact support.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Account Status Update\n\nHello ${data.first_name},\n\nYour MatchDay account status has been updated to: ${data.status}\n\nIf you have any questions, please contact support.`
  })
};

// ============================================================================
// SEND EMAIL FUNCTION
// ============================================================================

const sendEmail = async (to, template, data) => {
  try {
    const transporter = createTransporter();
    const emailContent = emailTemplates[template](data);

    const mailOptions = {
      from: `"MatchDay" <${process.env.EMAIL_FROM || 'noreply@matchday.com'}>`,
      to,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent:', info.messageId);
    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('❌ Email send error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// ============================================================================
// EXPORTED FUNCTIONS
// ============================================================================

module.exports = {
  // Send welcome email to new staff
  sendWelcomeEmail: async (userData, tempPassword) => {
    return await sendEmail(
      userData.email,
      'welcomeStaff',
      {
        ...userData,
        tempPassword
      }
    );
  },

  // Send password reset email
  sendPasswordReset: async (email, firstName, resetLink) => {
    return await sendEmail(
      email,
      'passwordReset',
      {
        first_name: firstName,
        resetLink
      }
    );
  },

  // Send status update email
  sendStatusUpdate: async (email, firstName, status) => {
    return await sendEmail(
      email,
      'statusUpdate',
      {
        first_name: firstName,
        status
      }
    );
  },

  // Generic send function
  send: sendEmail
};
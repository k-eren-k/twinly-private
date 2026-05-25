export const getEmailHtml = (content: string) => `
<!DOCTYPE html>
<html lang="tr" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>Twinly</title>
 
  <style>
    /* CSS Reset & Variables */
    :root {
      color-scheme: light;
    }
   
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
   
    body {
      margin: 0;
      padding: 0;
      background-color: #fafafa;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      color: #111827;
      line-height: 1.6;
    }
   
    /* Wrapper with subtle gradient */
    .wrapper {
      background: linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%);
      padding: 48px 20px;
      min-height: 100vh;
    }
   
    .container {
      max-width: 480px;
      margin: 0 auto;
      width: 100%;
    }
   
    /* Header - Minimalist Premium */
    .header {
      text-align: center;
      margin-bottom: 32px;
      padding: 0 20px;
    }
   
    .brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      transition: opacity 0.2s ease;
    }
   
    .brand-mark:hover {
      opacity: 0.8;
    }
   
    /* Logo Icon - Glassmorphism Effect */
    .logo-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #4338ca 100%);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-weight: 700;
      font-size: 20px;
      box-shadow:
        0 4px 6px -1px rgba(79, 70, 229, 0.2),
        0 2px 4px -2px rgba(79, 70, 229, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);
      position: relative;
      overflow: hidden;
    }
   
    .logo-icon::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 50%;
      background: linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 100%);
      pointer-events: none;
    }
   
    .brand-text-container {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }
   
    .logo-text {
      font-size: 22px;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.02em;
      line-height: 1;
      font-feature-settings: "cv02", "cv03", "cv04", "cv11";
    }
   
    .logo-subtitle {
      font-size: 11px;
      color: #6b7280;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      font-weight: 500;
      margin-top: 4px;
    }
   
    /* Main Card - Elevated Design */
    .card {
      background: #ffffff;
      border-radius: 20px;
      padding: 40px;
      box-shadow:
        0 20px 25px -5px rgba(0, 0, 0, 0.05),
        0 8px 10px -6px rgba(0, 0, 0, 0.02),
        0 0 0 1px rgba(0, 0, 0, 0.02);
      border: 1px solid rgba(229, 231, 235, 0.5);
      position: relative;
      overflow: hidden;
    }
   
    .card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #6366f1, #8b5cf6, #a855f7);
    }
   
    /* Typography Scale */
    .title {
      font-size: 26px;
      font-weight: 800;
      color: #111827;
      margin: 0 0 12px 0;
      letter-spacing: -0.025em;
      text-align: center;
      line-height: 1.2;
    }
   
    .subtitle {
      font-size: 15px;
      color: #4b5563;
      margin: 0 0 32px 0;
      line-height: 1.6;
      text-align: center;
      font-weight: 400;
    }
   
    /* OTP Section - Modern Glass Effect */
    .otp-section {
      background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 32px;
      text-align: center;
      margin: 28px 0;
      position: relative;
      box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.02);
    }
   
    .otp-label {
      font-size: 12px;
      font-weight: 600;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 12px;
      display: block;
    }
   
    .otp-code {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
      font-size: 42px;
      font-weight: 700;
      color: #4f46e5;
      letter-spacing: 0.2em;
      line-height: 1;
      text-shadow: 0 2px 4px rgba(79, 70, 229, 0.1);
      user-select: all;
      -webkit-user-select: all;
    }
   
    .otp-divider {
      width: 40px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
      margin: 16px auto;
    }
   
    /* Button - Modern Primary */
    .button-container {
      text-align: center;
      margin: 32px 0;
    }
   
    .button {
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      color: #ffffff !important;
      font-weight: 600;
      padding: 14px 32px;
      border-radius: 10px;
      text-decoration: none;
      display: inline-block;
      font-size: 15px;
      box-shadow:
        0 4px 6px -1px rgba(79, 70, 229, 0.2),
        0 2px 4px -2px rgba(79, 70, 229, 0.1);
      transition: all 0.2s ease;
      border: none;
      cursor: pointer;
      letter-spacing: -0.01em;
    }
   
    .button:hover {
      background: linear-gradient(135deg, #4338ca 0%, #4f46e5 100%);
      transform: translateY(-1px);
      box-shadow:
        0 10px 15px -3px rgba(79, 70, 229, 0.25),
        0 4px 6px -4px rgba(79, 70, 229, 0.1);
    }
   
    .button:active {
      transform: translateY(0);
    }
   
    /* Helper Text */
    .helper-text {
      font-size: 13px;
      color: #6b7280;
      line-height: 1.6;
      text-align: center;
      margin-top: 24px;
      padding: 16px;
      background: #f9fafb;
      border-radius: 12px;
      border: 1px solid #f3f4f6;
    }
   
    .helper-text a {
      color: #4f46e5;
      text-decoration: none;
      font-weight: 500;
      word-break: break-all;
    }
   
    .helper-text a:hover {
      text-decoration: underline;
    }
   
    /* Security Badge */
    .security-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 24px;
      padding: 12px;
      background: #ecfdf5;
      border: 1px solid #d1fae5;
      border-radius: 8px;
      font-size: 12px;
      color: #059669;
      font-weight: 500;
    }
   
    .security-badge::before {
      content: '🔒';
      font-size: 14px;
    }
   
    /* Footer - Clean & Minimal */
    .footer {
      text-align: center;
      padding-top: 32px;
      color: #9ca3af;
    }
   
    .footer-brand {
      font-weight: 700;
      color: #6b7280;
      margin-bottom: 8px;
      font-size: 14px;
    }
   
    .footer-text {
      font-size: 12px;
      line-height: 1.6;
      margin-bottom: 16px;
    }
   
    .footer-links {
      display: flex;
      justify-content: center;
      gap: 24px;
      margin-top: 16px;
    }
   
    .footer-links a {
      color: #6b7280;
      text-decoration: none;
      font-size: 12px;
      font-weight: 500;
      transition: color 0.2s ease;
    }
   
    .footer-links a:hover {
      color: #4f46e5;
    }
   
    .social-links {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 20px;
    }
   
    .social-icon {
      width: 36px;
      height: 36px;
      background: #f3f4f6;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      transition: all 0.2s ease;
    }
   
    .social-icon:hover {
      background: #e5e7eb;
      transform: translateY(-2px);
    }
   
    /* Responsive Design */
    @media only screen and (max-width: 600px) {
      .wrapper {
        padding: 32px 16px;
      }
     
      .card {
        padding: 32px 24px;
        border-radius: 16px;
      }
     
      .title {
        font-size: 22px;
      }
     
      .otp-code {
        font-size: 32px;
        letter-spacing: 0.15em;
      }
     
      .otp-section {
        padding: 24px;
      }
     
      .button {
        width: 100%;
        padding: 14px 24px;
      }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
    
     
      <div class="card">
        ${content}
      </div>
     
      <div class="footer">
        <div class="footer-brand">Twinly Inc.</div>
        <p class="footer-text">
          &copy; ${new Date().getFullYear()} All rights reserved.<br>
          Türkiye, Çorum
        </p>

       
        <div class="social-links">
          <a href="#" class="social-icon" aria-label="Twitter">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style="color: #6b7280;">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>
          <a href="#" class="social-icon" aria-label="LinkedIn">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style="color: #6b7280;">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          </a>
          <a href="#" class="social-icon" aria-label="GitHub">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style="color: #6b7280;">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
`;

export const verificationEmailTemplate = (code: string) => getEmailHtml(`
  <h1 class="title">Verify your email</h1>
  <p class="subtitle">Enter this verification code to complete your sign up and secure your account.</p>
 
  <div class="otp-section">
    <span class="otp-label">Verification Code</span>
    <div class="otp-code">${code}</div>
    <div class="otp-divider"></div>
    <p style="font-size: 12px; color: #9ca3af; margin-top: 8px;">Valid for 10 minutes</p>
  </div>
 
  <div class="security-badge">
    Secure verification • End-to-end encrypted
  </div>
 
  <p class="helper-text">
    Didn't request this code? You can safely ignore this email. For security concerns, contact us at
    <a href="mailto:security@twinly.me">security@twinly.me</a>
  </p>
`);

export const passwordResetEmailTemplate = (resetUrl: string) => getEmailHtml(`
  <h1 class="title">Reset your password</h1>
  <p class="subtitle">We received a password reset request for your account. Click the button below to create a new password.</p>
 
  <div class="button-container">
    <a href="${resetUrl}" class="button">
      Reset Password
    </a>
  </div>
 
  <p style="font-size: 13px; color: #6b7280; text-align: center; margin: 20px 0;">
    This link expires in 1 hour for security reasons.
  </p>
 
  <div class="helper-text">
    <strong style="color: #374151; display: block; margin-bottom: 8px;">Can't click the button?</strong>
    Copy and paste this link into your browser:<br>
    <a href="${resetUrl}">${resetUrl}</a>
  </div>
 
  <div class="security-badge">
    If you didn't request this, please ignore this email
  </div>
`);
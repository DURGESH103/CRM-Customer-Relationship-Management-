import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
};

export const emailTemplates = {
  verification: (name: string, token: string) => ({
    subject: 'Verify your SmartCRM AI account',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2>Welcome to SmartCRM AI, ${name}!</h2>
      <p>Click the button below to verify your email address.</p>
      <a href="${process.env.FRONTEND_URL}/verify-email?token=${token}" 
         style="background:#6366f1;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
         Verify Email
      </a>
      <p>This link expires in 24 hours.</p>
    </div>`,
  }),
  passwordReset: (name: string, token: string) => ({
    subject: 'Reset your SmartCRM AI password',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2>Password Reset Request</h2>
      <p>Hi ${name}, click below to reset your password.</p>
      <a href="${process.env.FRONTEND_URL}/reset-password?token=${token}"
         style="background:#6366f1;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
         Reset Password
      </a>
      <p>This link expires in 1 hour. If you didn't request this, ignore this email.</p>
    </div>`,
  }),
};

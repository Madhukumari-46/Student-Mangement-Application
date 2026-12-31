import nodemailer from "nodemailer";
import { logger } from "./logger.js";

const hasSmtpConfig = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!hasSmtpConfig()) {
    logger.warn(
      { to, subject, preview: text },
      "SMTP not configured; email logged in console for local dev"
    );
    return { delivered: false, devMode: true };
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
  return { delivered: true, devMode: false };
};

export const sendOtpEmail = async ({ to, otp, purpose }) => {
  const label =
    purpose === "parent_link"
      ? "Parent Account Verification"
      : "Password Reset Verification";
  const text = `Your ${label} OTP is ${otp}. It expires in 10 minutes. Do not share this code.`;
  const html = `
    <div style="font-family:Arial,sans-serif;padding:16px">
      <h2>${label}</h2>
      <p>Use the one-time code below (valid for 10 minutes):</p>
      <div style="font-size:28px;font-weight:bold;letter-spacing:6px;margin:12px 0">${otp}</div>
      <p style="color:#666;font-size:12px">If you did not request this, you can safely ignore this email.</p>
    </div>
  `;
  return sendEmail({ to, subject: `${label} - OTP Code`, text, html });
};

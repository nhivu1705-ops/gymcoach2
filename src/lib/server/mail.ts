// Gửi thư qua Gmail (SMTP, mật khẩu ứng dụng). Chỉ dùng trên máy chủ.
import nodemailer from "nodemailer";

export function mailReady(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

export async function sendMail(to: string, mail: { subject: string; text: string; html: string }): Promise<void> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) throw new Error("gmail-not-configured");
  const transport = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  await transport.sendMail({ from: `GymCoach <${user}>`, to, subject: mail.subject, text: mail.text, html: mail.html });
}

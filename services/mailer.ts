// Email sending (Nodemailer + Gmail SMTP). SMTP_USER/SMTP_PASS from .env.
// Without SMTP keys: production logs a CLEAR error (never silent), and
// development prints the code to the server console so the flow is testable.
import nodemailer from "nodemailer";
import { getEnv, isProduction } from "@/lib/env";

export async function sendPasswordResetEmail(
  to: string,
  code: string,
): Promise<void> {
  const { SMTP_USER, SMTP_PASS } = getEnv();

  if (!SMTP_USER || !SMTP_PASS) {
    if (isProduction()) {
      console.error(
        "SMTP_USER/SMTP_PASS missing — password reset email NOT sent to",
        to,
      );
    } else {
      console.log(`[DEV ONLY — no SMTP configured] reset code for ${to}: ${code}`);
    }
    return;
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: `"Subhanallah Collection ilmika" <${SMTP_USER}>`,
    to,
    subject: "আপনার পাসওয়ার্ড রিসেট কোড",
    text:
      `আপনার পাসওয়ার্ড রিসেট কোড: ${code}\n\n` +
      `কোডটি ১০ মিনিট পর্যন্ত কাজ করবে। আপনি অনুরোধ না করে থাকলে এই ইমেইল উপেক্ষা করুন।`,
  });
}

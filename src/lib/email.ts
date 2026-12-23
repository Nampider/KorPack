import "server-only";

/** Email stays off until RESEND_API_KEY and EMAIL_FROM are set. */
export const emailIsOn = () =>
  !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;

/** Sends a plain-text email. Returns false, without throwing, if it can't. */
export async function sendEmail(
  to: string[],
  subject: string,
  text: string,
): Promise<boolean> {
  if (!emailIsOn() || !to.length) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to,
        subject: subject.replace(/\s+/g, " "),
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok)
      console.error("Email was not sent. Resend status:", response.status);
    return response.ok;
  } catch (error) {
    console.error("Email was not sent:", error);
    return false;
  }
}

export const siteLink = (path: string) =>
  new URL(path, process.env.APP_BASE_URL ?? "http://localhost:3000").href;

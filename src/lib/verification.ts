import "server-only";

/** Resending stays off until its own Auth0 application is set up. */
export const canResend = () =>
  !!process.env.AUTH0_DOMAIN &&
  !!process.env.AUTH0_RESEND_CLIENT_ID &&
  !!process.env.AUTH0_RESEND_CLIENT_SECRET;

let token: { value: string; expiresAt: number } | null = null;

async function post(path: string, body: object, bearer?: string) {
  const response = await fetch(`https://${process.env.AUTH0_DOMAIN}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(bearer && { Authorization: `Bearer ${bearer}` }),
    },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Auth0 ${path}: ${response.status}`);
  return response.json();
}

async function getToken(): Promise<string> {
  // Auth0 limits how many tokens a month are free, so reuse each one.
  if (token && token.expiresAt > Date.now()) return token.value;
  const result = await post("/oauth/token", {
    grant_type: "client_credentials",
    client_id: process.env.AUTH0_RESEND_CLIENT_ID,
    client_secret: process.env.AUTH0_RESEND_CLIENT_SECRET,
    audience: `https://${process.env.AUTH0_DOMAIN}/api/v2/`,
  });
  token = {
    value: result.access_token,
    expiresAt: Date.now() + (result.expires_in - 60) * 1000,
  };
  return token.value;
}

/** Asks Auth0 to email a new link. Returns false, without throwing, if it can't. */
export async function sendVerificationEmail(auth0Id: string): Promise<boolean> {
  if (!canResend()) return false;
  // Auth0 IDs look like "auth0|123". Other providers must be named separately.
  const [provider, ...rest] = auth0Id.split("|");
  try {
    await post(
      "/api/v2/jobs/verification-email",
      {
        user_id: auth0Id,
        client_id: process.env.AUTH0_CLIENT_ID,
        ...(provider !== "auth0" && {
          identity: { provider, user_id: rest.join("|") },
        }),
      },
      await getToken(),
    );
    return true;
  } catch (error) {
    // The token may have been revoked, so get a new one next time.
    token = null;
    console.error("Verification email was not sent:", error);
    return false;
  }
}

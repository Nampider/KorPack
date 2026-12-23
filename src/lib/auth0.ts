import { Auth0Client } from "@auth0/nextjs-auth0/server";

const { AUTH0_DOMAIN, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_SECRET } =
  process.env;

/** Null until Auth0 is set up; the site then runs with sign-in switched off. */
export const auth0 =
  AUTH0_DOMAIN && AUTH0_CLIENT_ID && AUTH0_CLIENT_SECRET && AUTH0_SECRET
    ? new Auth0Client({ signInReturnToPath: "/account" })
    : null;

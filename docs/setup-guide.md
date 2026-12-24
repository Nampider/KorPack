# KorPack setup guide

How to set up KorPack on your computer, test it, and handle quotes. Run every command in the KorPack folder.

**Never commit `.env` or share its contents.** It holds your passwords and keys. Git already ignores it.

## 1. Create your `.env` file

You need Node.js 20.9 or newer (24 LTS recommended). Install the packages and copy the example settings:

```powershell
npm ci
```

```powershell
Copy-Item .env.example .env
```

Only copy the file the first time. Copying again replaces your saved settings.

## 2. Connect the database (Neon)

Neon hosts the Postgres database that stores products, buyers, and quotes.

1. Sign up at [neon.com](https://neon.com) and create a project called `korpack` in a US region. Leave Neon Auth off.
2. Click **Connect** and copy the string that starts with `postgresql://`.
3. In `.env`, replace everything after `DATABASE_URL=` with it.
4. If the string contains `sslmode=require`, change that part to `sslmode=verify-full`. This avoids a security warning.
5. Save, then create the tables:

```powershell
npm run db:migrate
```

6. Add the sample products:

```powershell
npm run db:seed
```

The first time, this says `Added 9 products; 0 already existed.` Running it again is safe and never overwrites your changes.

## 3. Connect sign-in (Auth0)

Auth0 is Okta's login service for customers. It stores passwords, so KorPack never sees them. The site still runs without it, but with accounts switched off.

1. Sign up at [auth0.com](https://auth0.com).
2. Go to **Applications > Create Application** and choose **Regular Web Application**.
3. In its **Settings**, add these and save:
   - **Allowed Callback URLs:** `http://localhost:3000/auth/callback`
   - **Allowed Logout URLs:** `http://localhost:3000`
4. Copy these into `.env`:

| Line in `.env`        | Value                                                         |
| --------------------- | ------------------------------------------------------------- |
| `AUTH0_DOMAIN`        | Domain, without `https://`                                    |
| `AUTH0_CLIENT_ID`     | Client ID                                                     |
| `AUTH0_CLIENT_SECRET` | Client Secret                                                 |
| `AUTH0_SECRET`        | A random value from the command below, not something in Auth0 |
| `APP_BASE_URL`        | `http://localhost:3000`                                       |

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Turn on the "Resend email" button (optional)

Buyers must verify their email before they can request a quote or send a message. This button lets them ask for a new link. It needs its own Auth0 application, because it uses a powerful permission that sign-in shouldn't have.

1. Go to **Applications > Create Application**, name it `KorPack resend` and choose **Machine to Machine Applications**.
2. Choose **Auth0 Management API**, select only the `update:users` permission and authorize it.
3. Copy its **Client ID** and **Client Secret** from **Settings** into `.env` as `AUTH0_RESEND_CLIENT_ID` and `AUTH0_RESEND_CLIENT_SECRET`.
4. Run `npm run db:migrate`, then restart the site.

`update:users` lets this application change any user, so keep its secret as safe as your other keys. Each account can resend 3 times an hour. Until this is set up, the button is hidden.

## 4. Choose who is an admin

In `.env`, set `ADMIN_EMAILS` to the email you sign in to KorPack with. Separate several with commas:

```text
ADMIN_EMAILS=you@example.com
```

The email must be verified. Google accounts normally are already.

## 5. Start the site

```powershell
npm run dev
```

Open [localhost:3000](http://localhost:3000). You should see nine items. Press `Ctrl+C` in the terminal to stop.

**Restart after every change to `.env`.**

## 6. Test the full flow

One account can play both the buyer and the admin.

1. Add an item to your order. To test samples too, open **Contact** and click **Add sample kit**.
2. Open **Order** and click **Request quote**.
3. Create an account or sign in, then enter your company details. Your order is kept.
4. Check the delivery address and click **Send request**. It appears under **Quotes** as "Waiting for our price".
5. Open **Admin**, choose the request, and click **Approve company**.
6. Enter the final prices and freight, then click **Send quote**.
7. Open **Quotes** and accept it. The status changes to "Accepted".
8. To test a rejection, send another request, then follow [Reject a company](#reject-a-company). Click **Approve company** afterward to undo it.

## Test the contact form

Messages are private: only admins can read them. Buyers need an account with a verified email to send one.

1. Sign in, open **Contact**, write a message and click **Send message**. You should see "Message sent".
2. Open **Admin > Messages**. Your message should be there.
3. Click **Mark as done**. It leaves the **Waiting** list but stays under **All**.

Each account can send 5 messages an hour, so you may see a limit message while testing.

**To show an email address on the Contact page,** set `CONTACT_EMAIL` in `.env`, then restart. Everyone can see it, so use a business address. Leave it blank to show none.

## Handling real quotes

1. **Check Admin for new requests.** Email is off until you complete the next section.
2. **Check that the buyer really represents the company** before approving it. Anyone can type any company name.
3. **Enter the final prices and freight.** Freight covers delivery to the buyer's address. Quotes last 14 days unless you change that.
4. **Tell the buyer their quote is ready** if email is off.
5. **After they accept, send an invoice yourself.** Payment happens outside the site.

You can send a new price until the buyer answers. They can only accept the latest one.

**Sample kits:** everyone who requests one is marked with a yellow **Sample kit** label, and Admin has a filter for them. The request also shows if that company asked before. Kits ship free, and a request for only a kit just needs your approval.

**Contact messages:** check **Admin > Messages** for new ones. Click the email address to reply from your own email app, then click **Mark as done**.

**Large orders:** the delivery option is not decided yet. The request form says you will agree the delivery method with the buyer.

### Reject a company

Reject a company if you can't confirm it's real or don't want to sell to it. If you just need more information, call or email the buyer first and leave the request open.

1. Open one of its requests in **Admin** and click **Reject company**.
2. Edit the message if you like. Keep it short and polite, and don't include private notes: the buyer will see it.
3. Click **Reject and notify buyer**.

KorPack then does three things:

- **Updates their requests.** All of the company's unanswered requests close. Under **Quotes**, the buyer sees "We couldn't offer a quote" and your message. Accepted quotes don't change, so contact the buyer yourself about those.
- **Emails the buyer** your message with a link to their requests. If email is off or fails, the page tells you, and you need to contact them yourself.
- **Stops new requests** from that company.

**If you change your mind,** open the request and click **Approve company**. Closed requests stay closed, and approving doesn't send an email, so ask the buyer to send a new request.

To turn down one request but keep the company, use **Close this request without a quote**. That doesn't send an email.

## Turn on email (optional)

You need a domain you own to email buyers.

1. Create an account at [resend.com](https://resend.com) and verify your domain.
2. Create an API key.
3. Add both lines to `.env`, then restart:

```text
RESEND_API_KEY=your-key
EMAIL_FROM=KorPack <quotes@your-domain.com>
```

Admins then get an email for new requests, answers and contact messages, and buyers get one when their quote is ready or their company is rejected. Use an `EMAIL_FROM` address with an inbox you check, because buyers may reply. Send yourself a test quote first: this has not been tested with a real Resend account yet.

## Change products and prices

```powershell
npm run db:studio
```

This opens an editor for your real data, so changes take effect on the next page load.

- **Prices** are in the `price_tiers` table, as thousandths of a dollar: `145` means $0.145.
- **To hide a product,** set `active` to `false` in the `products` table instead of deleting it.
- Changing a price never changes quotes that buyers already requested.

## After pulling new code

New code may need new packages or tables. Both commands are safe to run every time:

```powershell
npm ci
```

```powershell
npm run db:migrate
```

Stop the site before running `npm ci`.

## Fix common problems

| What you see                     | What to do                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| "We couldn't load this page"     | Read the error in the terminal. Usually `DATABASE_URL` is wrong or a table is missing.      |
| `relation "..." does not exist`  | Run `npm run db:migrate`.                                                                   |
| "Password authentication failed" | Copy the full connection string from Neon again.                                            |
| "Accounts aren't available yet"  | Fill in all the `AUTH0_` lines in `.env`, then restart.                                     |
| "Callback URL mismatch"          | Add `http://localhost:3000/auth/callback` to Allowed Callback URLs in Auth0.                |
| No **Admin** link                | Check that `ADMIN_EMAILS` matches your sign-in email and that it is verified. Then restart. |
| "Verify your email"              | Click the link in Auth0's email, then click **I've verified my email**.                     |
| "We couldn't send the email"     | Read the error in the terminal, then check the two `AUTH0_RESEND_` lines and permission.    |
| `sslmode` security warning       | In `.env`, change `sslmode=require` to `sslmode=verify-full`, then restart.                 |
| Port 3000 is already in use      | Stop the other copy of the site with `Ctrl+C` in its terminal.                              |
| Settings seem to be ignored      | Save `.env`, check that it is in the main KorPack folder, then restart.                     |

If a password or key is ever exposed, reset it in Neon, Auth0, or Resend, then update `.env`.

## Before real buyers use it

- Replace the sample products and prices with verified ones.
- Put the site online, with a separate live database, Auth0 application, and keys. Add the live address to Auth0 and set it as `APP_BASE_URL`.
- Use a paid Neon plan for longer backups, and test restoring one.
- Turn on email.
- Connect your own email service in Auth0 too. Its built-in sender is only for testing, and buyers can't request a quote until they verify their email.
- Turn on the [Resend email button](#turn-on-the-resend-email-button-optional) for the live Auth0 application too.
- Get your quote terms, privacy policy, and tax setup checked by a professional.

See [architecture](architecture.md) for how the code is organized and what comes next.

# Salah Auto Parts mobile app

The mobile app is an Expo client for the Salah Auto Parts website. It uses
the same Supabase project and the same production web API, so users share:

- Supabase accounts and Google authentication
- Products and product images
- Authenticated cart items
- Orders and order history

The mobile app does not contain server secrets. The Supabase publishable key
is safe for client use; the service-role key and SMTP credentials are not.

## Production services

The currently deployed web application and API are:

```text
https://salah-auto-parts-shop.vercel.app
```

The mobile production environment should use this URL as
`EXPO_PUBLIC_WEB_API_URL`.

## Prerequisites

Install:

- Node.js
- Expo Go for initial phone testing
- An Expo account for Expo CLI
- An Android device or iPhone
- EAS CLI when creating a distributable build

The phone and computer must use the same Wi-Fi network when using Expo LAN
mode. A phone must never use `localhost` to reach the development computer.

## Environment variables

Create the mobile environment file:

```bash
cd mobile
cp .env.example .env
```

For testing against the deployed website, set `mobile/.env` to:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_publishable_or_anon_key
EXPO_PUBLIC_WEB_API_URL=https://salah-auto-parts-shop.vercel.app
```

Use the same Supabase URL and publishable/anon key as the web app. Use the
Supabase project root URL, not a URL ending in `/rest/v1/`.

For local web API testing, temporarily use your computer's LAN address:

```env
EXPO_PUBLIC_WEB_API_URL=http://YOUR_COMPUTER_LAN_IP:3000
```

Never add any of these to `mobile/.env`:

```text
SUPABASE_SERVICE_ROLE_KEY
SMTP_PASS
SMTP_USER
```

After changing `.env`, restart Expo so the new values are loaded.

## Supabase production setup

Before testing synchronized carts or mobile checkout:

1. Open the production Supabase project.
2. Open **SQL Editor → New query**.
3. Open `supabase/migrations/006_shared_cart.sql` in this repository.
4. Copy its SQL contents into the SQL Editor.
5. Click **Run**.

Do not paste the file path into the SQL Editor. Paste the SQL itself.

Verify the migration:

```sql
select to_regclass('public.cart_items');
```

Expected result:

```text
public.cart_items
```

The current Vercel deployment must also include these API routes before
production mobile testing:

```text
/api/cart
/api/cart/items
/api/orders
```

An unauthenticated request to `/api/cart` should return `401`, not `404`.

## Authentication redirect configuration

### Supabase

Open **Authentication → URL Configuration** in Supabase.

Set the Site URL to:

```text
https://salah-auto-parts-shop.vercel.app
```

Add the website callback:

```text
https://salah-auto-parts-shop.vercel.app/auth/callback
```

For a standalone mobile build, also add:

```text
salahautoparts://auth/callback
```

The mobile scheme is defined in `mobile/app.json`.

### Google Cloud

In the Google OAuth client used by Supabase, add this authorized redirect URI:

```text
https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback
```

Replace `YOUR_PROJECT_ID` with the Supabase project ID. For this project, the
callback is:

```text
https://bsacxdsfsnuchbbloadc.supabase.co/auth/v1/callback
```

Enable Google under **Supabase → Authentication → Providers → Google** and
paste the Google Client ID and Client Secret there.

The Google Cloud callback and the mobile callback are different:

```text
Google → Supabase:
https://bsacxdsfsnuchbbloadc.supabase.co/auth/v1/callback

Supabase → installed mobile app:
salahautoparts://auth/callback
```

## Test with Expo Go

Install dependencies and check the mobile project:

```bash
cd mobile
npm install
npm run typecheck
```

Start Expo:

```bash
npx expo start --lan
```

If LAN mode cannot connect, use:

```bash
npx expo start --tunnel
```

Use `--clear` only when dependencies changed or Expo is serving stale code:

```bash
npx expo start --tunnel --clear
```

Open the project in Expo Go by scanning the QR code.

### Expo Go test checklist

Use the same account on the live website and in Expo Go:

```text
https://salah-auto-parts-shop.vercel.app
```

Confirm:

- The public product page opens before sign-in.
- Product names, brands, prices, and images load.
- Email sign-up and sign-in work.
- Google sign-in returns to Expo Go.
- Website-to-mobile cart synchronization works.
- Mobile-to-website cart synchronization works.
- Cart quantities and removals synchronize.
- Mobile checkout creates an order.
- The order appears in the website account page.
- Customer and shop email notifications arrive.
- Sign-out and sign-in preserve the correct account isolation.

For Expo Go Google sign-in, the app prints:

```text
Mobile OAuth redirect URI: exp://...
```

Add that exact `exp://.../auth/callback` URL to Supabase Redirect URLs while
using Expo Go. Do not use a `localhost` URL. The `exp://` callback is for
development only; the standalone app uses `salahautoparts://auth/callback`.

## Create a production-ready preview build

Expo Go is for development testing. To test the real mobile callback and share
an installable app with other testers, create an EAS preview build.

Install and authenticate with EAS:

```bash
npm install -g eas-cli
cd mobile
eas login
eas whoami
```

Configure EAS once:

```bash
eas build:configure
```

Create an Android preview build:

```bash
eas build --platform android --profile preview
```

When the build completes, EAS provides an install link for the APK. Install
it on a test Android phone and test Google sign-in using:

```text
salahautoparts://auth/callback
```

For iOS, an Apple Developer account is required:

```bash
eas build --platform ios --profile preview
```

Distribute the iOS build through TestFlight.

## Release checklist

Before sharing a production build:

- [ ] The Supabase cart migration is applied.
- [ ] The Vercel API routes return `401`, not `404`, when unauthenticated.
- [ ] `mobile/.env` points to the production Vercel URL.
- [ ] Supabase Site URL is the production website.
- [ ] Website and mobile redirect URLs are allow-listed.
- [ ] Google is enabled in Supabase.
- [ ] Expo Go tests pass.
- [ ] Android or iOS preview build tests pass.
- [ ] No service-role or SMTP secret is in mobile configuration.

## Troubleshooting

### The phone cannot connect to Expo

- Confirm the phone and computer are on the same Wi-Fi.
- Open `http://YOUR_COMPUTER_LAN_IP:3000` in the phone browser for local API
  testing.
- Disable VPN temporarily.
- Avoid guest Wi-Fi networks that isolate devices.
- Try `npx expo start --tunnel`.

### The mobile cart returns 404

Deploy the latest web code to Vercel and confirm `/api/cart` exists. A
production API should return `401` for an unauthenticated request, not `404`.

### Google sign-in does not return to the app

Check that the exact callback for the current environment is in Supabase:

```text
Expo Go:
exp://.../--/auth/callback

Standalone build:
salahautoparts://auth/callback
```

Restart Expo after changing redirect URLs.

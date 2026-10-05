# Salah Auto Parts mobile app

This is a separate Expo client in the same repository. It uses the same
Supabase project and the deployed web API, so it shares accounts, products,
images, and authenticated cart rows with the website.

## Local setup

```bash
cd mobile
cp .env.example .env
# Edit .env with the same Supabase project URL and publishable key.
# Set EXPO_PUBLIC_WEB_API_URL to http://YOUR_COMPUTER_LAN_IP:3000
npm install
npx expo start
```

For a physical phone, the phone and computer must be on the same Wi-Fi
network. Do not use `localhost` for `EXPO_PUBLIC_WEB_API_URL` on a phone;
use the computer's LAN address, for example `http://192.168.1.10:3000`.

## Synchronization test

1. Sign in on the website and mobile app with the same account.
2. Add a product on the website.
3. Open the mobile Cart tab; the item should appear from `cart_items`.
4. Add or remove an item on mobile.
5. The website cart reloads from Supabase Realtime.

The `supabase/migrations/006_shared_cart.sql` migration must be applied before
testing. The web API must be deployed or running on the LAN address.

Only the publishable Supabase key belongs in this app. Never add the service
role key, SMTP password, or other server secrets.

## Google sign-in

Enable Google in Supabase under `Authentication → Providers → Google`. In
Google Cloud, use this provider callback URL:

```text
https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback
```

When using Expo Go, the app uses the direct `exp://` callback generated for
the current Expo connection. The app logs it as `Mobile OAuth redirect URI`.
Copy that complete URL from the Metro terminal and add it to Supabase under
`Authentication → URL Configuration → Redirect URLs`. Do not use a
`localhost` URL. When building the standalone app, also add:

```text
salahautoparts://auth/callback
```

Restart Expo after changing redirect URLs:

```bash
npx expo start --tunnel --clear
```

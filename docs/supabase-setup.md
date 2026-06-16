# Supabase setup guide

This turns the app from a local prototype into a multi-device system. The app
code is already wired and config gated: with no keys it runs locally as before;
with keys it connects to your Supabase project.

## 1. Create the project
1. Sign in at https://supabase.com and create a new project.
2. Pick a region close to Zambia (for example, EU West or South Africa if available).
3. Note your project URL and the anon public key from Project Settings, API.

## 2. Run the schema
1. Open the SQL editor in the dashboard.
2. Paste and run `supabase/schema.sql` (top to bottom).
3. Paste and run `supabase/seed.sql` to load the menu.

This creates every table, row level security policy, trigger, the realtime
publication, and the `menu-images` storage bucket.

## 3. Configure the app
Copy `.env.example` to `.env` and fill in:

```
EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

Restart the dev server so Expo picks up the new env values:

```
npx expo start -c
```

The anon key is safe to ship in the client. Row level security, not the key,
is what protects the data.

## 4. Create staff and manager accounts
Customers self register in the app. Staff are created by you:

1. In the dashboard, Authentication, Users, add a user with an email and password.
2. Find that user's id, then in the SQL editor set their role:
   ```sql
   update public.users set role = 'manager' where id = '<user-id>';
   -- or 'staff' for kitchen, 'rider' for delivery
   ```
3. The first manager can promote others from inside the app later (the
   "manager updates any user" policy allows it).

## 5. Roles
- `customer` default for everyone who signs up.
- `staff` kitchen device: sees all orders, flips item availability.
- `manager` staff powers plus menu editing and role management.
- `rider` sees and updates only orders assigned to them.
- `admin` full access.

## 6. Realtime
Already enabled by the schema (`alter publication supabase_realtime add table ...`).
No dashboard toggles needed. Connected devices receive order and menu changes
automatically through the subscriptions in `src/hooks/useRealtime.ts`.

## 7. Storage
The `menu-images` bucket is public read, manager write. Upload item photos there
and store the public URL in `menu_items.image_url`.

## 8. Push notifications (later)
Architecture is in place (`push_tokens` table and `src/services/notifications.ts`).
To turn it on you will add `expo-notifications` and a small Edge Function or
server that reads `push_tokens` and calls the Expo push API. Not required for the
core multi-device sync, which uses realtime.

## 9. Expo Go vs development build
Everything here works in Expo Go on SDK 54 (Supabase JS, realtime over WebSocket,
AsyncStorage session). You only need a development build later if you adopt
`expo-notifications` for real push or `react-native-mmkv` for storage.

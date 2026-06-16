# Location services

Map-based delivery location picking, saved locations (Home / Work / Other), and
distance-based delivery estimates. Built with `expo-location` and
`react-native-maps`.

## Customer experience
- Settings -> Saved locations -> "Add a location on the map", or "Pin on map" at
  checkout, opens the map picker.
- The map pans under a fixed centre pin (the standard "move the map, not the pin"
  pattern). A "my location" button recentres on the device's GPS position.
- The pinned point is reverse-geocoded to a human address, the customer picks a
  category (Home / Work / Other) and optional notes, and saves.
- At checkout, saved locations show as chips. Selecting one fills the address and
  drives the delivery estimate.

## Stored fields
Each saved location holds `category`, `label`, `address`, `lat`, `lng`, `notes`.
Locally this is `SavedAddress` in `src/store/preferences.ts` (persisted, v3).
Server-side it maps to `public.customer_addresses` (see migration 0004).

## Delivery estimation
`src/utils/distance.ts`:
- `haversineKm(a, b)` great-circle distance.
- `estimateRoadKm` applies a 1.35 winding factor to approximate road distance.
- `estimateDelivery(from, to)` returns `{ km, fee, minutes }`. Fee = K20 base +
  K4/km rounded to K5; time = 15 min prep buffer + travel at 22 km/h.

Origin is the shop branch in `src/data/shop.ts` (`SHOP.coordinates`). The checkout
shows the live distance, ETA, and distance-based fee; if no map point is selected
it falls back to a flat K25.

These are estimates. For exact road distance and ETAs, call a routing API
(Google Distance Matrix, Mapbox, or self-hosted OSRM) and cache the result on the
order. The function boundary (`estimateDelivery`) is the single place to swap in.

## Database (migration 0004)
- `shops`: branch locations (multi-branch ready). Seeded with the 9TO9 branch.
- `customer_addresses`: + `category`, `address`, `latitude`, `longitude`, `notes`.
- `orders`: + `delivery_lat`, `delivery_lng`, `distance_km`, `shop_id` (snapshot).
- `haversine_km(...)` and `nearest_shop(lat,lng)` SQL functions.

## Scalable location architecture
1. Now: haversine on the client and in SQL. Good to thousands of orders.
2. Multi-branch: `nearest_shop()` routes each order to the closest active branch;
   store `shop_id` and `distance_km` on the order at creation.
3. Scale geo queries: enable PostGIS, store `geography(Point,4326)`, add a GiST
   index, and replace `haversine_km` with `ST_DistanceSphere` / `ST_DWithin` for
   fast radius and nearest-neighbour queries.
4. Real routing: a small Edge Function calls a routing provider for true ETA and
   driving distance, cached per order. The client keeps using `estimateDelivery`
   for the instant pre-submit estimate.
5. Live rider tracking (future rider app): stream rider GPS into a
   `rider_locations` table (or Supabase Realtime broadcast) and show the rider on
   the customer's tracking map.

## Permissions and keys
- `app.json` declares the location permission strings and the plugin.
- iOS in Expo Go uses Apple Maps (no key). For a production Android build, set a
  Google Maps API key in `app.json` under `android.config.googleMaps.apiKey`
  (currently a placeholder).

## Implementation plan (status)
1. Done: distance util, shop coordinates, geo address model (prefs v3).
2. Done: `LocationPickerScreen` (map, centre pin, my-location, reverse geocode,
   category save), updated `AddressesScreen`, routes wired.
3. Done: checkout uses saved geo locations and shows distance-based estimate.
4. Done: SQL migration 0004 (shops, geo fields, distance functions).
5. Next (server cutover): persist `customer_addresses` and order geo fields to
   Supabase, and route orders to `nearest_shop`.

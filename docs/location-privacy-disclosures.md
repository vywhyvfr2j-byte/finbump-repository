# Location disclosures — what the code actually does, and the store answers

Written after the restaurant finder shipped, because the correct answers depend on
where the coordinates go. Re-check this file whenever that path changes.

## 1. The implementation, as built

| Step | What happens |
| --- | --- |
| Permission | Requested only when the user taps **Use my current location** in the restaurant finder (`RestaurantAreaPicker` → `FindRestaurantSheet.requestLocation`). Never on app open, never in the background. |
| Accuracy | `enableHighAccuracy: false`, `timeout: 10000`, `maximumAge: 300000` — coarse, may reuse a fix up to 5 minutes old. No watch, no tracking. |
| On device | Latitude/longitude live in React state only. Not written to localStorage, not cached, cleared when the sheet closes. |
| Transmission | Sent in the authenticated request body (`lat`, `lng`) to the app's own backend function `suggest-restaurants` over HTTPS, together with radius, party size, cuisine, budget, dietary needs and notes. |
| Server | The function validates the range and interpolates the coordinates into a prompt string ("latitude 42.05, longitude -87.69"). It writes **no** entity, no log line, no analytics event. |
| Third parties | The prompt goes to the AI model provider through Base44's AI gateway, with web search on. The coordinates are part of that one prompt. |
| Retention | Nothing is stored by FinBump. The provider's own retention is not something FinBump controls — see §5. |
| Results | Restaurant coordinates returned by the search are public business locations and are shown on the map. Only the restaurant name/address is saved with the meal. |
| Map tiles | `RestaurantMap` loads raster tiles straight from `tile.openstreetmap.org` in the user's browser: OpenStreetMap receives the IP address and the viewed map area. No account data, no coordinates of the user beyond the viewport being shown. |
| Opt-out | Typing a ZIP code / city / area sends no device location at all. Permission can be refused or revoked; every other feature works unchanged. |

Analytics: the location is **not** included in any `track-analytics-event` call, and no
analytics event is emitted by the finder.

## 2. Google Play — Data safety

- **Does your app access or use location?** Yes.
- **Data type:** Location → **Approximate location**. Do not declare precise location:
  high-accuracy GPS is never requested.
- **Collected:** Yes (it leaves the device to our servers and to the AI provider).
- **Shared:** Yes — with the AI model provider that runs the search. Not with advertisers
  or data brokers.
- **Processed ephemerally:** leave this **unchecked**. It is not stored by FinBump, but the
  provider's retention is not ours to guarantee, and claiming ephemeral processing would
  understate the disclosure.
- **Required or optional:** **Optional** — the user can search by typed area instead.
- **Purposes:** App functionality.
- **Encrypted in transit:** Yes.
- **Deletion request:** users can delete their account in-app (Settings → account deletion),
  which already satisfies the deletion requirement; there is no stored location to delete.

## 3. Google Play — location-related declarations

- **Location permissions:** `ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION` already appear in
  the Android build (previously flagged as unrequested). With this feature they are now
  genuinely used, so declare them instead of removing them.
- **Purpose:** user-initiated "find restaurants near me" search. Not advertising, not
  analytics, not background, not geofencing, not children-directed.
- **Prominent disclosure:** satisfied in-app by the line under the location option ("used only
  to run this search, not saved to your account") plus the permission prompt itself, which
  fires only on the tap.
- **No background access**, no `ACCESS_BACKGROUND_LOCATION`.

## 4. Apple App Privacy (iOS)

- **Coarse Location** — Collected: Yes. Linked to the user: Yes (sent with the authenticated
  request). Used for tracking: No. Purpose: App Functionality.
- **Precise Location** — not requested.
- **Retention:** FinBump does not retain it; the App Privacy answers do not need a retention
  entry beyond "not retained", but state the same provider caveat if Apple asks.
- **Info.plist:** verify `NSLocationWhenInUseUsageDescription` exists in the native build and
  reads plainly, e.g. "FinBump uses your location only when you tap 'Use my current location'
  in the restaurant finder, to find places nearby. It is not stored." There is no
  `NSLocationAlwaysAndWhenInUseUsageDescription` and none is needed.

## 5. Still to confirm (outside the code)

1. **AI provider retention.** Whether the search prompt (coordinates included) is retained by
   the model provider depends on the provider's terms and Base44's gateway settings. Confirm
   before wording any answer as "not retained by third parties" — today the policy says only
   what FinBump does and that the request is passed to the provider.
2. **Native manifest review.** The Play Console location questions must match the built
   artifact, not this repository. Re-run the permission audit on the next Android build.
3. **Optional hardening.** If you want "approximate" to be literally true regardless of what
   the device returns, round to 2 decimals (≈1 km) before sending:
   `Math.round(lat * 100) / 100`. At 5–25 mile radii it changes nothing about the results.

## 6. What was updated in the app

- Privacy policy: new **section 4 "Device location"** (what is received, where it goes, what is
  not done, the map, the choice), OpenStreetMap added to the sharing section, and all following
  sections renumbered. Both English and Spanish.
- In-app: a one-line notice under the location option in the restaurant finder, and the same
  wording mirrored in the Spanish UI.

# MotionCare: "The Digital Workshop"

An interactive prototype for the BTU Ideathon 2027 case. It shows how a customer app, a manager control
room and the mechanics' bay tablets share one live data model. When the customer books, approves or pays,
the manager's KPIs and the 25-bay grid change straight away.

Everything runs on the device: there is no backend, and the data is simulated from the numbers in the case.

## Run it

```bash
cd app
npm install
npx expo start
```

Then do one of these:

- **Phone:** scan the QR code with **Expo Go**. You need the Expo Go build for **SDK 58**.
- **Browser:** press `w`. Customer screens are laid out at phone width; the manager and tablet views use the full width.
- **Emulator:** press `a` (Android) or `i` (iOS simulator, macOS only).

Checks: `npm run typecheck` and `npm run lint`.

## Five-minute demo script

The name at the top right ("Customer", "Manager", "Mechanic") opens the **demo controls**: switch role, cut the
workshop Wi-Fi, pause the simulation, switch between a returning and a new customer, jump to the next step, or start over. Nothing else on screen is demo-only,
apart from the simulated locker scan.

1. **Book (Customer)**
   - The Prius and "Oil and filters" are already picked, with a 10:00 drop-off in the busy morning.
   - **Prius repair history** under the cars opens its past visits: in June the mechanic advised new front brake pads.
     The Hyundai has never been in, so it shows the empty history. Turning off **Returning customer** in the demo
     controls empties all three.
   - Tap **Switch to 13:00**. The price drops 10% and the visit gets shorter.
   - Tap **Book 13:00**.
2. **Status**
   - The visit moves on its own: one second is about 3 workshop minutes.
3. **Report**
   - After the inspection, swipe through 5 findings, or tap one in the list.
4. **Approve**
   - Choose **Do it** or **Not now** for each repair. The total and ready time update.
   - **Slide to sign** sends the decision to the bay.
5. **Manager**
   - **Today:** KPIs that are off target come first, each with one action. Try **Send afternoon offer**.
   - **Bays:** the customer's car has an orange outline. Tap any bay for details.
   - **Plan:** the case's P&L, EBITDA, ₾300k investment and 9-month payback.
6. **Mechanic**
   - Turn off **Workshop Wi-Fi** in the demo controls, then record findings or finish a stage. Work is saved on the tablet.
   - Turn it back on. Everything is sent in order and the customer gets the updates.
7. **Pay**
   - Pay (no money is taken), then use the pickup code. **Simulate scan at locker** collects the car.
   - Rate the visit. The score feeds the manager's NPS.
   - The visit is now in the car's repair history: **Book** shows **See repair history**.

## Project structure

```
app/                 routes only: each file points at a screen
  (customer)/        booking, status, report, approve, payment
  (manager)/         dashboard, bays, impact
  (mechanic)/        tablet
  bay/[id], demo     sheets
screens/             one folder per screen, with the parts only that screen uses
components/
  ui/                shared building blocks: Txt, Button, Group, Status, Plate, Screen ...
  shell/             header, tab bar, offline strip, notification banner, sheet frame
store/
  useAppStore.ts     puts the store together
  actions/           what people do: booking, job, workshop
  engine/            what the simulation does: bays, job stages, clock tick
data/                case numbers, services, slots, vehicles, findings, KPIs, bays, finance
lib/                 ready-time and pricing logic, formatting, haptics, hooks, status labels
theme/               tokens.json (colours and radii, also read by Tailwind), fonts, motion
types/               shared TypeScript types
```

Design rules are in [MOBILE-DESIGN.md](MOBILE-DESIGN.md).

## Stack

- **Core:** Expo SDK 58, React Native 0.88, TypeScript, Expo Router (file-based routes).
- **Styling:** NativeWind 4 with Tailwind CSS 3. NativeWind 4 requires Tailwind 3, not 4.
- **State:** Zustand 5.
- **Animation and gestures:** Reanimated 4 with react-native-worklets, and Gesture Handler 3. Slide-to-sign uses the v3 `usePanGesture` hook API.
- **Graphics and native APIs:** react-native-svg, react-native-qrcode-svg, expo-haptics, and Overpass from Google Fonts.

## Where the numbers come from

Most figures in the app come straight from the case:

- **Centre:** 25 bays (8 Express / 17 Complex), 40 mechanics.
- **2026 KPIs:** 61% utilization, 52 min wait, 62% on-time, 12% upsell, NPS 70.
- **Booking flow:** the 09–19 flow split, 38/27/15/14/9 → 22/22/21/20/18.
- **Investment and returns:** the ₾300k investment, P&L, EBITDA and payback.

Assumptions made for the prototype (also listed on the Plan screen):

- **Parts wait:** the 24 min baseline and its 15 min threshold are not in the case data.
- **Prices and durations:** service prices and durations are illustrative. The off-peak discount is 10% of the base service only, VAT included.
- **ETA model:** the ready time is a transparent rule-based estimate (intake → queue → inspection → labour → QC), not a trained model.
- **Simulated activity:** bay activity, other customers and revenue ticks are simulated around the case baselines.

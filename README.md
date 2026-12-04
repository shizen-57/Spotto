# Spotto

Spotto is a proposed space and logistics platform for facilities and renters in Bangladesh. The Round 1 prototype shows how idle space could become bookable and how a facility could coordinate a truck's arrival, gate verification, dock use, and departure.

## Run the Round 1 prototype

Use Node.js 22.12 or later and install the locked dependencies from the repository root.

```sh
npm ci
npm run dev
```

`npm run build` produces the static site in `dist/`. Use `npm run preview` to test that output locally. The Vercel configuration uses the Vite preset and serves `dist/`. Deploy a production URL with `npx vercel --prod` from a signed-in Vercel account, or have the GitHub repository owner connect the repo to a Vercel project. Verify the production link in a signed-out browser before submitting.

## Explore the prototype

The start screen has four dock doors, one per workspace. All four share one browser-local demo, and open tabs stay in sync, so a booking made in one tab reaches the gate in another.

- **Find space (renter).** Search and filter 14 sample spaces on an illustrated map of Uttara, Tongi and Gazipur. Hover a card to highlight its pin, or drag and scroll the map. Hourly spaces use a drag-to-select time ruler that respects booked and closed slots. Checkout covers vehicle choice (with a Bangla plate builder), payment method and house rules. The result is a gate pass with a scannable QR code, a calendar (.ics) download and a printable receipt. **Bookings** lets you request check-in, extend a window or cancel.
- **Host space (owner).** The overview shows a live dock board for today, sample revenue and the SDG 9.4 pilot measures. **Listings** lets you pause, reprice and paint weekly availability in 30-minute blocks. **List a space** is a five-step wizard: type, basics, map pin, pricing, review. **Cameras** links a sample CCTV feed to a bookable space. **Simulate vacancy** drives the truck out of frame and raises an alert. You choose which half-hours to publish.
- **Run the gate (guard).** Pick an arrival from today’s queue and press <kbd>Space</kbd> to read the plate. Press <kbd>Enter</kbd> to lift the barrier. Try **Headlight glare** to force a manual plate entry, a walk-up truck with no booking, or an early arrival. Each check-in and check-out notifies the renter and host and appears in the event log. The console also times each verification.
- **Watch it work (walkthrough).** Seven steps follow one supplier truck through bay publication, slot choice, the pass, the plate read, check-in, unloading and departure, on an animated plan of the facility. Use the arrow keys or **Autoplay**.
- Press <kbd>Ctrl</kbd> <kbd>K</kbd> anywhere to search spaces, bookings (including Bangla plate digits) and pages. **Workspace → Reset demo data** restores the samples.

To see the full loop, open **Bookings → SP-7K2Q** in one tab and the **Gate** in another. Request check-in from the pass, then scan and admit the truck at the gate. The renter’s pass changes to *On site*.

## Track 2.5 and SDG Target 9.4

The pitch leads with industrial and enterprise automation. A sample Gazipur garment facility keeps one dock available for its own trucks, exposes two idle docks, and coordinates a supplier's visit. The owner marketplace applies the same listing and reservation flow to parking, warehouse and storage, distribution and fulfilment, loading bays, truck yards, and retail units.

Target 9.4 concerns more resource-efficient and environmentally sound industry. During a pilot, compare similar shifts at the same facility by measuring:

| Measure | How to measure it |
| --- | --- |
| Queue wait | Minutes from joining the queue to reaching the dock |
| Engine-on idle time | Observed idle minutes per completed truck visit |
| Resource use | Used dock-hours divided by available dock-hours |
| Gate verification | Manual versus scan-assisted time, exact plate reads, and false acceptances |

Report the dates, sample sizes, and data source. Keep estimated or simulated results labelled. These are Spotto measures. The UN's official Target 9.4 indicator tracks carbon dioxide emissions per unit of value added.

The proposed model is a per-facility subscription for operational tools plus a commission on completed external rentals. Validate willingness to pay with facility managers and test usage with dispatchers and security staff.

## Build plan for confirmed finalists

The rulebook opens the implementation window on **11 December 2026 at noon**, Bangladesh time, and closes it on **20 December at 11:59 p.m.** Keep Round 1 work to the static prototype, pitch, and documentation. Write and commit the backend, database, live integrations, and AI during the build window. Plan meaningful commits across at least eight build days and have each contributor use their own GitHub account.

| Window | Milestone |
| --- | --- |
| 11–12 Dec | Set up the application and server-side roles. Define facilities, resources, time windows, reservations, and gate events. |
| 13–15 Dec | Connect owner availability and renter bookings to transactional storage. Test that simultaneous reservations cannot overbook a resource. |
| 16–17 Dec | Implement gate verification and the camera/OCR proof of concept. Use consented or synthetic evaluation samples and include manual review for unclear plates. |
| 18–19 Dec | Compare manual and assisted verification. Add operational measures, test edge cases, and rehearse the end-to-end demo. |
| 20 Dec | Fix integration failures, verify deployment, and complete core code before the build window ends. |

A proposed production stack is the existing web UI with a lightweight server API and PostgreSQL. Keep consent and capacity enforcement on the server. For the first AI feature, use plate detection plus OCR to extract a candidate registration, then verify it against the active reservation. Model results can suggest matches. Booking and gate rules determine whether a visit may proceed.

## Round 1 submission and disclosures

The **5 December** submission requires the public-access deck, pitch video, GitHub repository, and deployed prototype. Check repository visibility, asset rights, and the required open-source license before submission. The organizer decides whether prior development history is eligible.

- AI coding assistants helped write the code. Earlier rounds used OpenAI tools, including for the category artwork, which the current interface no longer uses. The current interface was rebuilt with Claude. Listing drawings, the map, the truck and CCTV scenes are generated in code. The two warehouse photos are sample images and are labelled *Illustrative image*. The frontend uses React, Vite, Motion, qrcode-generator and Fontsource fonts (Archivo, JetBrains Mono and Noto Sans Bengali).
- Sample people, plates, facilities, demand, prices, and bookings illustrate the UI. They are not measured market or SDG results.
- The current demo is a static React and Vite frontend with no backend. State lives in `localStorage` and syncs between tabs through `BroadcastChannel`. In keeping with the Phase 1 integration boundary, the active prototype uses an illustrative, hand-drawn map and sample locations. Plate reading and vacancy detection are animations, not models. Earlier commits include OpenStreetMap tiles and browser geolocation experiments. The organizer decides whether that history is eligible.

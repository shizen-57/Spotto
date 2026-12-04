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

- **Continue as renter** opens Spotto’s original home screen. Search and filter listings, switch between list and illustrative map views, save spaces, and try the booking, payment, and profile screens.
- **Continue as owner** opens the owner workspace. Create a timed rental, appointment, or flexible lease, link a sample facility gate, publish availability, and review listings and gate activity in **Management**.
- **Management → Camera vacancy alerts** lets an owner link a sample CCTV camera for a loading bay, garage, or fulfilment hub. **Simulate vacancy** adds an in-app notification. Review it and publish selected times, or dismiss it. This flow uses fixture data and browser-local state.
- **Explore the demo → Start enterprise walkthrough** follows one truck from dock availability through booking, plate review, and check-out. Try the unreadable plate to exercise manual verification, or restart the walkthrough from the completed visit.
- To try a shared booking across workspaces, publish time for a **Scheduled appointment → Loading Bay** as owner. In **Profile → Switch demo profile**, continue as renter and find the published bay, or open **Explore the demo → Book an approved slot**. Book a window using a fictional plate, request check-in from the gate pass, then open the relevant gate display to verify entry and departure.

Both workspaces are part of the same React app and share browser-local demo state. The gate sticker, plate read, times, and payments are simulated. The original screen layouts, styles, and controls are mounted by React from the existing view templates. Illustrative maps and selectable sample areas keep the prototype self-contained.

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

- OpenAI tools assisted coding and created the category artwork. The relevant screens label their AI-generated category icons. The frontend uses React, Vite, and html-react-parser.
- Sample people, plates, facilities, demand, prices, and bookings illustrate the UI. They are not measured market or SDG results.
- The current demo is a static React and Vite frontend. In keeping with the Phase 1 integration boundary, the active prototype uses illustrative maps and sample locations. Earlier commits include OpenStreetMap tiles and browser geolocation experiments. The organizer decides whether that history is eligible.

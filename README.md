# Spotto

Spotto is a proposed space and logistics platform for facilities and renters in Bangladesh. The Round 1 prototype shows how idle space could become bookable and how a facility could coordinate a truck's arrival, gate verification, dock use, and departure.

## Run the Round 1 prototype

Use Node.js 22.12 or later and install the locked dependencies from the repository root.

```sh
npm ci
npm run dev
```

`npm run build` produces the static site in `dist/`. Use `npm run preview` to test that output locally. The Vercel configuration uses the Vite preset and serves `dist/`. Deploy a production URL with `npx vercel --prod` from a signed-in Vercel account, or have the GitHub repository owner connect the repo to a Vercel project. Verify the production link in a signed-out browser before submitting.

## Try one truck visit

1. Choose **Continue as owner** or **Start factory demo**. Bay 1 stays private for company trucks. Publish selected sample windows for bays 2 and 3.
2. Select **Switch to renter**. Compare the earliest eligible slot with an alternative, then confirm a sample reservation. To start directly as a renter in a fresh session, choose **Load sample availability**.
3. Open **My booking** and choose **Present pass at sample gate**. The same visit opens on the owner’s gate display. Try an unreadable plate and use **Review manually**, or use the clear sample. Entering a mismatched plate leaves the visit pending.
4. Confirm check-in and check-out, then open **Completed visits** to see the recorded times and the pilot measurement plan. Use **Restart factory demo** to clear that sample visit and start again.

The owner and renter interfaces share one simulated booking in the same browser. Refreshing retains the sample state when browser storage is available. The gate sticker, plate read, times, and payment are simulated. Use a fictional plate. The wider marketplace remains available from the renter interface with its own browser-local demo data. The renter map uses an illustrative diagram and selectable sample areas.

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

- OpenAI tools assisted coding and created the category artwork. The marketplace labels its AI-generated category icons. React and Vite are the open-source tools used to build the new frontend.
- Sample people, plates, facilities, demand, prices, and bookings illustrate the UI. They are not measured market or SDG results.
- The current demo is a static React and Vite frontend. In keeping with the Phase 1 integration boundary, the active prototype uses illustrative maps and sample locations. Earlier commits include OpenStreetMap tiles and browser geolocation experiments. The organizer decides whether that history is eligible.

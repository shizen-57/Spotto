# Spotto

Spotto is a proposed space and logistics platform for facilities and renters in Bangladesh. The Round 1 prototype shows how idle space could become bookable and how a facility could coordinate a truck's arrival, gate verification, dock use, and departure.

## Try the Round 1 prototype

Open `index.html` in a browser or use the deployed demo. The app uses sample listings and browser-side UI state. Reservations, payments, vacancy signals, gate passes, and OCR results are simulations.

- **Start here** with **Explore the demo → Start enterprise walkthrough**. Publish two sample docks, choose a slot, review a booking, try an unreadable sample plate, then confirm check-in and check-out.
- **Try listing and booking** with **Profile → Switch demo profile**. As **Slot owner**, create an hourly rental, appointment, or monthly lease. Set availability. Switch to **Normal user** in the same tab and find or book the space.
- **Preview arrival** from **Profile → Booking schedule**. The demo checks the sample booking against the selected gate sticker and time. The gate display is a sample interface.
- **Browse the map preview** through **Find → Map view**. Locations and prices use built-in fixture data and an illustrative map.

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

- OpenAI tools assisted coding and created the category artwork. The demo labels AI-generated category icons.
- Sample people, plates, facilities, demand, prices, and bookings illustrate the UI. They are not measured market or SDG results.
- The current demo is a self-contained HTML, CSS, and JavaScript frontend. The illustrative map does not request map tiles or device location. The earlier prototype history includes live map and location experiments.

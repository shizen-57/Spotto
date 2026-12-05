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

The app has two workspaces that share one browser-local demo: **renting** (the home page) and **hosting** (**List your space** or the profile menu). Open tabs stay in sync.

- **Home** has search, categories, your current bookings, a map of nearby spaces and the spaces you can use by the hour right now.
- **Explore** lists spaces beside an OpenStreetMap map. Pins and cards highlight each other, the map frames the results as you filter, and **locate** centres on your position. Listings paginate at **5 per page**, every category stays visible, and the bottom-right switch changes the layout between **List**, **Split** and **Map**. The default split view gives more room to the listing column and less to the map.
- **Hourly spaces (parking, loading docks).** Pick a day and type the time you expect to arrive (any minute within opening hours, or tap *In 15 min*, *In 30 min* or *In 1 hour*). The page shows how many spots are free at that time and suggests the next free time if it's full. Pay **50% of one hour** in advance to hold a spot for 30 minutes after that time. Tap **I’ve arrived** or show your QR pass at the gate to start the meter. **End session and pay** bills the time used in 30-minute steps and deducts the advance. If nobody checks in within 30 minutes, the hold expires and the spot frees up.
- **Storage by the day (warehouses and cold storage).** Choose how much space you need and a **start and end date**; there's no arrival time. The price is the monthly rate ÷ 30 per day, multiplied by the number of days. A **20% advance** confirms the booking, the rest is billed when you move out, and moving out early is charged only for the days used.
- **Leases (shop spaces, truck yards, monthly loading-bay contracts).** Choose a start date and 1, 3, 6 or 12 months. A 20% advance confirms the lease and the balance is settled at move-out.
- **Open and container storage** don’t ask renters to pick units, because each yard’s layout differs. Renters describe their goods, roughly how much space they need and their dates. The host replies with a monthly rate under **Reservations → Requests**, and the total is charged per day for the dates requested. Accepting the quote opens a **12-hour window** to pay the 20% advance; the rest is due at move-out.
- **QR check-in and checkout.** Every confirmed booking has a QR pass under **Bookings**. Renters show it to the host, who scans or pastes the reference in **Reservations → Scan QR**. The host can check a renter in, end an hourly session and collect the balance, or confirm a weekly/monthly checkout. Renters can also check themselves in and out from the booking page.
- **Payment** asks for a vehicle only for parking, docks and yards. It validates bKash and Nagad numbers and card details (test card 4242 4242 4242 4242), and offers company invoices for terms. No money moves.
- **Listings show real photos.** Each listing shows photos of a similar space (real garages for parking, racked warehouses, cold rooms and so on), credited under the gallery. The 3D icons are used only on the category tiles. **List a space** can add one to five of the host’s own photos, resized in the browser, with the first as the cover. The description step also has a **Write with AI** mock draft.
- **Hosting** has today’s arrivals board, earnings, listings with pause, repricing and opening hours, a five-step **List a space** form with a map pin, reservations including storage requests, and the QR gate scanner.
- Press <kbd>Ctrl</kbd> <kbd>K</kbd> to search spaces, bookings and pages. **Profile menu → Reset demo data** restores the samples.

## AI features in this prototype (mock)

These features are deliberately frontend-only mocks. They use sample data and browser state; no image, payment or booking data leaves the browser. They are labelled as mock in the interface.

- **CCTV-linked idle-space radar.** Linked cameras report a bay as occupied or vacant. The assistant turns sustained idle capacity into a host notification with an estimated monthly upside, plus **Notify me** and **List space** actions.
- **Demand forecast and price suggestion.** The Cameras page shows a seven-day demand chart and an 8% price suggestion for the selected listing. **Apply suggestion** updates the demo rate.
- **AI listing writer.** The listing wizard drafts a description from the type, area, capacity, detail and amenities. The host edits it before publishing.
- **Automatic number-plate reading (ANPR).** Gate cameras read every plate without anyone pressing a button. A booked vehicle is checked in when the entrance camera reads its plate and checked out and billed when the exit camera reads it. Reads under 70% confidence and vehicles with no booking are only logged. **AI & cameras → Vehicles seen** lists every car, motorbike and truck, filterable by type, inside now, no booking and needs review. Tapping a plate shows the vehicle, its booking and a recording from each camera that saw it; unclear reads can be confirmed by typing the plate. The five demo cameras (Tongi dock and Diabari parking) show simulated traffic. Webcam, HLS stream and image sources run real on-device Tesseract OCR on motion, which reads Latin characters only; Bengali plates need a plate-trained model on a server.
- **Live meter in Reservations.** Opening an hourly booking shows the running meter (time parked, billed so far, advance, due if the vehicle leaves now, time to the next 30-minute step), the vehicle's type, make, colour and driver, the live bay or gate camera with the plate highlighted, and that vehicle's recordings at the listing.
- **QR gate assistant.** The host scanner looks up a renter's reference, shows the booking, and offers the correct check-in or checkout action.

The rulebook implementation window opens on **11 December 2026 at noon**, so these remain simulations in the Round 1 prototype rather than live AI or backend integrations.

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

## Photo credits

Listings without host uploads show openly licensed **Wikimedia Commons photos** of similar spaces, listed below and credited under each gallery. The category tiles use AI-generated 3D icons. Hosts can upload their own listing photos, which are resized in the browser.

| Category | File | Author | License | Source |
| --- | --- | --- | --- | --- |
| Parking | `parking-1.webp` | Shadman Samee from Dhaka, Bangladesh | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:A_Bangladeshi_parking_lot_-2_(32447957741).jpg) |
| Parking | `parking-2.webp` | Wpcpey | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Star_Ferry_Multi-storey_Car_Park_Interior_2014.jpg) |
| Parking | `parking-3.webp` | Ksowqleo3 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:HK_Sheung_Wan_Connaught_Road_Central_%E6%9E%97%E5%A3%AB%E8%A1%97%E5%A4%9A%E5%B1%A4%E5%81%9C%E8%BB%8A%E5%A0%B4_Rumsey_Street_Multi-storey_Car_Park_interior_April_2013.JPG) |
| Warehouse | `warehouse-1.webp` | Axisadman | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Modern_warehouse_with_pallet_rack_storage_system.jpg) |
| Warehouse | `warehouse-2.webp` | Emiliano García-Page Sánchez | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Visita_a_la_empresa_XPO_Logistics_en_Cabanillas_del_Campo_-_39870402465.jpg) |
| Warehouse | `warehouse-3.webp` | WireCrafters | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:RackBack_Pallet_Rack_Containment_Panels.jpg) |
| Loading Bay | `loading-bay-1.webp` | Joost J. Bakker | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Truck_trailer_loading_dock_-_Flickr_-_Joost_J._Bakker_IJmuiden.jpg) |
| Loading Bay | `loading-bay-2.webp` | PattayaPatrol | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:DFC_5396_Night_shift_at_the_loading_bay_delivery_trucks_parked_inside_a_dimly_lit_warehouse_in_Pattaya.jpg) |
| Loading Bay | `loading-bay-3.webp` | Mavencostseg | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Loading_Dock_With_a_Trailer_and_Pickup_Truck,_Upper_East_Side,_New_York_City_(MV-NYC-0627).jpg) |
| Truck Yard | `truck-yard-1.webp` | David Martin | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Truck_parking_area,_Membury_Services_Eastbound_-_geograph.org.uk_-_8402744.jpg) |
| Truck Yard | `truck-yard-2.webp` | W.carter | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Truck_no_parking-parking_area_at_Uddevalla_port_2.jpg) |
| Truck Yard | `truck-yard-3.webp` | Mak | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chander_gari.JPG) |
| Cold Storage | `cold-storage-1.webp` | U.S. Department of Agriculture | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:20131121-OC-RAE-0129.jpg) |
| Cold Storage | `cold-storage-2.webp` | Danny Gershoni | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ice_factory_and_cold_storage_warehouse_-_Kiryat_Yam_2.jpg) |
| Cold Storage | `cold-storage-3.webp` | Globetrotter19 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Matusz-Vad_cold_store,_Koer_Street,_2017_Kobanya.jpg) |
| Open Storage | `open-storage-1.webp` | Rept0n1x | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pallets_in_Birkenhead.jpg) |
| Open Storage | `open-storage-2.webp` | Yourusernamewillbepublic2 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pallet_Wall.jpg) |
| Open Storage | `open-storage-3.webp` | Sergej Majboroda (https://polyhaven.com/all?a=Sergej%20Majboroda / https://web.archive.org/web/20230623180233/https://polyhaven.com/all?a=Sergej%20Majboroda) via Poly Haven | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Backdrop_-_Brick_Factory_02_-_DSC_3734_RAW-Export_(Sergej_Majboroda_via_Poly_Haven).png) |
| Container Storage | `container-storage-1.webp` | Roy Upam | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stacking_Intermodal_container_in_Port_of_Chittagong_(05).jpg) |
| Container Storage | `container-storage-2.webp` | TrainLearnGrow | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Container_depot.jpg) |
| Container Storage | `container-storage-3.webp` | Moheen Reeyad | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stacking_Intermodal_container_in_Port_of_Chittagong_(14).jpg) |
| Shop Space | `shop-space-1.webp` | joiseyshowaa | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Old_Town_Dhaka_(2433941788).jpg) |
| Shop Space | `shop-space-2.webp` | Estormiz | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Uusikatu_8_Oulu_20210320_01.jpg) |
| Shop Space | `shop-space-3.webp` | Oast House Archive | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Shuttered_Shop_on_George_Street_-_geograph.org.uk_-_1936070.jpg) |

## Round 1 submission and disclosures

The **5 December** submission requires the public-access deck, pitch video, GitHub repository, and deployed prototype. Check repository visibility, asset rights, and the required open-source license before submission. The organizer decides whether prior development history is eligible.

- AI coding assistants helped write the code. Earlier rounds used OpenAI tools, including for the 3D category icons on the category tiles. The current interface was rebuilt with Claude. Listing photos are openly licensed Wikimedia Commons images, credited above, or photos a host uploads in the browser. The frontend uses React, Vite, Motion, Leaflet with react-leaflet, qrcode-generator and Fontsource fonts (Archivo, JetBrains Mono and Noto Sans Bengali).
- Sample people, plates, facilities, demand, prices, and bookings illustrate the UI. They are not measured market or SDG results.
- The current demo is a static React and Vite frontend with no backend. State lives in `localStorage` and syncs between tabs through `BroadcastChannel`. Maps load OpenStreetMap tiles through Leaflet, and the locate button uses browser geolocation when allowed. Check this against the Phase 1 integration boundary before submitting. Locations of the sample spaces are approximate. Earlier commits include OpenStreetMap tiles and browser geolocation experiments. The organizer decides whether that history is eligible.

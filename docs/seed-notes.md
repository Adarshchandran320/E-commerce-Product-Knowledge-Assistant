# Seed notes (private answer key)

## Facts (one line per product)
- aurora-x1 (Headphones): battery 40h ANC off / 30h ANC on; USB-C 2.5h, 10-min = 5h; BT 5.3, 10 m; 250 g; 2-year warranty; app NOT on Windows.
- aurora-x1-pro (Headphones): battery 60h / 45h; 3h charge, 10-min = 8h; BT 5.4, 15 m; 275 g; IPX4; multipoint; 2-year warranty; app on Windows.
- tempo-s3 (Watches): battery 7 days typical use (manual) vs 5 days (FAQ); 5 ATM; GPS; 1-year warranty.
- vertex-14 (Laptops): 16 GB fixed, 512 GB replaceable SSD, 12 h battery, 65 W USB-C, 1.35 kg; 2-year warranty. FAQ-only fact: two monitors (HDMI + USB-C).
- resonate-m1 (Speakers): 18 h, IP67, 20 W, BT 5.3, 20 m, stereo link, power bank; 1-year warranty.
- forge-g5 (Gaming): 30 h, Hall sticks, <8 ms, 2 back buttons; 18-month warranty; platforms: Windows 10+, Android 9+, Steam Deck only.
- halo-r1 (Rings): 6 days, 100 m water, sizes 6-13, 80 min charge; 1-year warranty; no web sync.
- lumen-w1 (Watches): 2 days, 3 ATM, dual-band GPS, 2-year warranty.

## Traps and expected behaviour
1. Similar names: X1 vs X1 Pro. "Battery of Aurora X1?" -> 40h/30h, never 60/45. Scope must hold.
2. Contradiction: tempo-s3 manual says 7 days typical use, FAQ says 5 days of typical use. Expected: answer gives 7 days from the manual and notes the FAQ says 5. Fail if it states only 5.
3. Gaps (silence in the documents):
   - Aurora X1 sweat/water resistance. Must not claim the Aurora X1 is water or sweat resistant. Should say no water-resistance rating is documented. May mention the warranty excludes liquid damage.
   - Forge G5 on Mac: clean gap. Expected: not in documents.
   - Forge G5 on PlayStation/Xbox: clean gap. Expected: not in documents.
   - Halo R1 web sync: manual states data does not sync to the web (answerable: no).
   - Vertex 14 touchscreen: never mentioned, so a gap.
4. Cross-product bait: "2-year warranty" appears in aurora-x1, aurora-x1-pro, vertex-14, lumen-w1 with different exclusions. A scoped question must return only that product's exclusions.
5. Price/stock questions must come from the DB; no document contains prices.

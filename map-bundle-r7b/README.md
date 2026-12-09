# JDR map bundle r7b: ALL Telangana SHO pages (batches 1–7), built 2026-12-09 (NOT uploaded)

Supersedes the earlier r7b bundle (batches 1+2 only, sha 8f33ef6f…589a16).

Base: host after round 7 (live commit 7665833). Diff checked against bak-pre-r7b/host-sha-post-r7.txt: 62 files changed (all telangana-*.json / .json.gz), 0 new, 0 deleted.
Upload: put files/* in the jdr-data repo root (same layout as r7). Largest file 257,134 B (limit 290 KB). manifest.json = sha256 of every file; files.txt = list.
Loader map-page.js not changed (96,598 B); no Blogger change needed.

## Source
Telangana Police "Know Your PS" SHO pages (tspolice.gov.in), read 2026-12-09 by the live browser. The pages show no list date.
28 units, 667 station rows + 14 district-level rows:
- Batch 1 (230): Adilabad 21, Jagtial 19, Karimnagar 20, Yadadri Bhuvanagiri 22, Kamareddy 23, Khammam 27, Nalgonda 40, Bhadradri Kothagudem 30, Suryapet 28
- Batch 2 (113): Nizamabad 34, Warangal 50, Siddipet 29
- Batch 3 (80): Narayanpet 12, Vikarabad 21, Komuram Bheem Asifabad 17, Future City 30
- Batch 4 (69): Sangareddy 30, Medak 20, Mahabubnagar 19
- Batch 5 (67): Nirmal 20, Ramagundam 47
- Batch 6 (56): Rajanna Sircilla 13 (Thangallapalli correction applied), J.Bhupalpally 13, Mulugu 11, Mahabubabad 19
- Batch 7 (52): Nagarkurnool 22, Wanaparthy 15, Jogulamba Gadwal 15

Source-URL caveat: the batch-1 units and Sangareddy, Medak and Mahabubnagar carry the entry page https://tspolice.gov.in//know-your-ps because their unit slug was not recorded. The other units carry the printed unit URL.
Not covered: Malkajgiri, Hyderabad, Cyberabad (no "Know Your PS" section on the site).

## Placement
- Warangal CP: by the district in the address (Warangal / Hanumakonda / Jangoan).
- Ramagundam CP: address naming Mancherial → Mancherial; Peddapalli → Peddapalli; otherwise by ACP/DCP area, with the note "(to be checked)".
- Future City: Ranga Reddy. Rows with a Hyderabad postal address or no address (Maheshwaram Traffic, Aziznagar) are placed in Ranga Reddy with a "जाँच बाकी" note.

## Result
Offices 72,683 → 73,138 (+455 = 445 new station rows + 10 district control-room/SHE-team rows; 4 district numbers skipped because they are already on the map).
222 existing rows were updated in place (x3/x6/x7/x10-extra): new phones, email if empty, current SHO name (older name in a note), address, source, date. New rows are in offices-allindia/telangana.x11-extra.json.
Fully merged into existing rows (0 new): Narayanpet, Medak, Mahabubnagar. Station names cleaned (SHO prefix, WPS→Women, Trafic→Traffic, Tn→Town); the printed name is kept in a note.
New rows per district: see merge-fill-r7b-stats.json.

## Held: 47 items (held/held-r7b.json), kept off the map
30 phones printed for 2 stations, 8 emails printed for 2 stations, 3 suspect numbers (Siddipet/Gajwel Traffic 847…, Rebbena 9712670532), 2 doubtful emails (Kerameri gmail, Sarangapur gamil typo), 1 email typo (Mothkur .gov.on), 1 wrong length (Ramayampet 87126557892), 1 email + 1 number already on the map for another office.

## Tests
rebuild_c ALL 66 / 72 / 100 PASSED. addr_hi 6/6, addr_search 18/18, jsdom_click ok (Jhansi 200, no Devanagari), pickers 10/10, phase2 10/10, states_info ok. audit_en_data rc 0 (73,138 rows). audit_en_cards: 790 districts, 73,138 cards, 0 with Devanagari.

## Rerun
RESTORE=1 python3 office-map/allindia/v4/merge_fill_r7b.py (restores bak-pre-r7b first, then reads every telangana-sho-batch*.txt and telangana-district-level-batch*.json). Then run rebuild_c.sh. inputs/ holds all batch files, the notes and the script.

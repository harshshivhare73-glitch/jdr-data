# map-bundle-dp — Delhi Police directory merge (OFFLINE, NOT uploaded)

Source: https://delhipolice.gov.in/telephonedirectory ("Last Updated On: 04.11.2026"), read by live browser 2026-12-09 14:36–14:46 IST.
Raw table: ~/workspace/jdr-work/delhi-police/delhi-police-2026-12-09.md / .json (206 stations + 10 cyber PS).
Merge script (idempotent, restores delhi*.json from office-map/bak-pre-dp first): ~/workspace/jdr-work/delhi-police/merge_delhi_police.py
Station Hindi names + district mapping: ~/workspace/jdr-work/delhi-police/stations_meta.py (Hindi spellings written by Muse).

## Result
- 206 stations: 111 matched existing station rows (137 rows updated, as some stations had duplicate rows across files), 94 new rows (delhi.xdp-extra.json), 1 not added (Okhla Vihar Metro: no contact printed).
- 10 cyber PS merged into existing round-5 cyber rows (13 numbers added, 0 new rows).
- Map total 67,061 → 67,155 rows; Delhi 861 offices.
- New rows per revenue district: Old Delhi 5, Central 2, East 12, West 6, South West 4, New Delhi 11, Central North 7, North 8, Outer North 4, North West 13, South 7, South East 14, North East 1.
- Every station row: name "Police Station X" / "थाना X", designation SHO / थाना प्रभारी (SHO), no officer name, "पता: जानकारी जल्द", source URL + fetch date 2026-12-09 (lu 2026-11-04).
- Old delhi.gov.in numbers that are not in the 04.11.2026 directory moved into the note ("older list number, not in current directory").
- Misprinted emails (spaces, I-for-l) only in the note, never as mailto.

## Held (not shown) — see held/held-dp.json
- Wrong length: 275815456 (Aman Vihar), 2616899 (R.K. Puram), 91-11-2309301 (North Avenue); truncated 20871636 (Ashok Vihar).
- Printed for two stations: 23242020 (Kamla Market + Chandni Mahal), 23961522 (Sarai Rohilla Rly + Old Delhi Rly), 6828400579 (Janak Puri + Janakpuri Metro).
- Email shometro.igia@delhipolice.gov.in: kept on IGI Airport Metro only, held for Janakpuri Metro.
- 22832500: only in note "NE district switchboard", never as a station number.

## Revenue-district mapping (13 districts of the map; no Shahdara/Dwarka/Outer/Rohini revenue district exists in map data)
- Central police district → Central: 8
- Central police district → Old Delhi: 7
- Dwarka police district → South West: 9
- Dwarka police district → West: 2
- East police district → East: 11
- IGI Airport police district → South West: 2
- Metro police district → Central North: 2
- Metro police district → East: 1
- Metro police district → New Delhi: 3
- Metro police district → North East: 1
- Metro police district → North West: 2
- Metro police district → Old Delhi: 1
- Metro police district → South: 1
- Metro police district → South East: 2
- Metro police district → South West: 1
- Metro police district → West: 2
- New Delhi police district → New Delhi: 11
- North police district → Central North: 3
- North police district → North: 6
- North police district → Old Delhi: 6
- North-East police district → North East: 14
- North-West police district → Central North: 7
- North-West police district → North: 4
- Outer police district → Central North: 1
- Outer police district → North West: 5
- Outer police district → Outer North: 1
- Outer police district → West: 3
- Outer North police district → North: 3
- Outer North police district → Outer North: 5
- Railways police district → Central: 1
- Railways police district → Central North: 1
- Railways police district → East: 1
- Railways police district → New Delhi: 1
- Railways police district → Old Delhi: 2
- Railways police district → South East: 1
- Rohini police district → North West: 10
- Shahdara police district → East: 8
- Shahdara police district → North East: 3
- South police district → South: 11
- South police district → South East: 4
- South-East police district → South East: 15
- South-West police district → New Delhi: 2
- South-West police district → South: 7
- South-West police district → South West: 3
- West police district → Central: 4
- West police district → West: 8

Uncertain placements (75), note says 'जाँच बाकी / check':
- 5 DBG Road -> Central
- 6 Pahar Ganj -> Central
- 7 I.P. Estate -> Old Delhi
- 8 Kamla Market -> Old Delhi
- 13 Nabi Karim -> Old Delhi
- 27 Mohan Garden -> West
- 31 Dabri -> South West
- 36 Binda Pur -> South West
- 49 Kashmere Gate -> Old Delhi
- 50 Roop Nagar -> Central North
- 51 Gulabi Bagh -> Central North
- 52 Sarai Rohilla -> Central North
- 55 Subzi Mandi -> Old Delhi
- 56 Bara Hindu Rao -> Old Delhi
- 58 Wazirabad -> North
- 61 Maurice Nagar -> North
- 62 Civil Lines -> North
- 63 Women PS, North -> North
- 65 Mahendra Park -> North
- 66 Maurya Enclave -> Central North
- 70 Mukherjee Nagar -> North
- 73 Subhash Place (Saraswati Vihar) -> Central North
- 74 Bharat Nagar -> Central North
- 90 Ranhola -> West
- 91 Rani Bagh -> Central North
- 92 Raj Park -> North West
- 96 Paschim Vihar West (Mianwali Nagar) -> West
- 97 Paschim Vihar East -> West
- 98 Nihal Vihar -> North West
- 100 Swaroop Nagar -> North
- 104 Shahbad Dairy -> Outer North
- 106 Bhalswa Dairy -> North
- 111 Kanjhawala -> North West
- 126 Mansarovar Park -> North East
- 140 Kotla Mubarak Pur -> South East
- 141 Lodhi Colony -> South East
- 142 Defence Colony -> South East
- 158 Sagar Pur -> South West
- 160 Vasant Kunj South -> South
- 162 Kishan Garh -> South
- 163 Sarojini Nagar -> New Delhi
- 164 Safdarjung Enclave -> South
- 166 South Campus -> South
- 167 Vasant Kunj North -> South
- 168 Vasant Vihar -> South
- 170 Naraina -> Central
- 171 Punjabi Bagh -> West
- 173 Kirti Nagar -> Central
- 174 Khyala -> West
- 176 Inder Puri -> Central
- 179 Maya Puri -> West
- 182 IGI Airport -> South West
- 183 Domestic Airport (Palam Airport) -> South West
- 184 Yamuna Depot Metro -> East
- 185 Nehru Place Metro -> South East
- 186 INA Metro -> New Delhi
- 187 IGI Airport Metro -> South West
- 188 Janakpuri Metro -> West
- 189 Nangloi Metro -> North West
- 191 Raja Garden Metro -> West
- 192 Netaji Subhash Place Metro -> Central North
- 193 Rithala Metro -> North West
- 194 Azadpur Metro -> Central North
- 195 Kashmere Gate Metro -> Old Delhi
- 196 Shastri Park Metro -> North East
- 197 Ghitorni Metro -> South
- 198 Okhla Vihar Metro -> South East
- 199 Pragati Maidan Metro -> New Delhi
- 200 Subzi Mandi Railway Station -> Old Delhi
- 201 Delhi Cantt. Railway Station -> New Delhi
- 202 Sarai Rohilla Railway Station -> Central North
- 203 Old Delhi Railway Station -> Old Delhi
- 204 Anand Vihar Railway Station -> East
- 205 Hazrat Nizamuddin Railway Station -> South East
- 206 New Delhi Railway Station -> Central

## Files
27 files (26 changed host files delhi-2…delhi-14 .json/.gz + map-page.js, which is byte-identical to the current one). Max 156,568 B (≤290 KB). No deletions, no new file names.
Copy files/* to the jdr-data repo map-data host dir (same place as round-5 bundle). Round-6 (x9) data: NOT included (no x9 files existed at build time).
If round 6 later restores offices-allindia from bak-pre-r6 (pre-Delhi), re-run merge_delhi_police.py before its rebuild.
Tests: rebuild_c.sh 100/100, click/pickers/phase2/states/addr_hi/addr_search all pass, audit_en_cards Delhi 861 cards 0 Devanagari.
Backups: ~/workspace/jdr-work/office-map/bak-pre-dp/ (offices-allindia delhi*.json, map-data-host top-level files, map-page.js).
Full audit_en_cards: 790 districts, 67,155 cards, 0 with Devanagari.

#!/usr/bin/env python3
"""ROUND 7b: Telangana Police "Know Your PS" SHO pages (live browser, 2026-12-09) -> data/offices-allindia.
Base = offices-allindia after round 7 (live 7665833). New rows -> telangana.x11-extra.json; matched existing
station rows are updated in their own file. Re-runnable: by default restores offices-allindia from
office-map/bak-pre-r7b/offices-allindia first, then reads ALL input files
  district-fill-7/live-browser/telangana-sho-batch*.txt          (pipe rows, 11 columns)
  district-fill-7/live-browser/telangana-district-level-batch*.json (clearly labelled district numbers)
Held -> office-map/held-r7b.json ; stats -> office-map/merge-fill-r7b-stats.json
Rules: values as printed; a phone or email printed for 2+ different stations is held from all of them;
numbers on earlier held lists stay held; a number/email already on the map for another office is held;
malformed emails held; gmail kept with note; nothing guessed.
"""
import glob, json, os, re, shutil, sys, collections, difflib

H = os.path.expanduser("~")
LB = f"{H}/workspace/jdr-work/district-fill-7/live-browser"
OFF = f"{H}/workspace/your_files/jdr-blogger/data/offices-allindia"
BAK = f"{H}/workspace/jdr-work/office-map/bak-pre-r7b/offices-allindia"
OUTX = "x11-extra"
TODAY = "2026-12-09"
sys.path.insert(0, f"{H}/workspace/jdr-work/office-map/lang")
from lang_fill import hi_from_en  # noqa: E402

if os.environ.get("RESTORE", "1") == "1":
    for f in glob.glob(f"{OFF}/*.json"):
        os.remove(f)
    for f in glob.glob(f"{BAK}/*.json"):
        shutil.copy2(f, OFF)

# The browser report gives only the entry page; exact unit-page slugs were not recorded, so no unit URL is guessed.
SRC = "https://tspolice.gov.in//know-your-ps"
UNIT = {  # unit as printed -> (map district, source url)
    "Adilabad": ("Adilabad", SRC),
    "Jagtial": ("Jagitial", SRC),
    "Karimnagar": ("Karimnagar", SRC),
    "Yadadri Bhuvanagiri": ("Yadadri Bhuvanagiri", SRC),
    "Kamareddy": ("Kamareddy", SRC),
    "Khammam": ("Khammam", SRC),
    "Bhadradri Kothagudem": ("Bhadradri Kothagudem", SRC),
    "Nalgonda": ("Nalgonda", SRC),
    "Suryapet": ("Suryapet", SRC),
    # batch 2: unit list URLs printed in the browser report
    "Nizamabad": ("Nizamabad", "https://www.tspolice.gov.in/nizamabad/know-your-ps"),
    "Siddipet": ("Siddipet", "https://www.tspolice.gov.in/siddipet/know-your-ps"),
    "Warangal": (None, "https://www.tspolice.gov.in/warangal/know-your-ps"),  # commissionerate: placed by address
    # batches 3-7 (2026-12-09 evening): unit URLs as printed; Sangareddy/Medak/Mahabubnagar slugs not printed -> entry page
    "Narayanpet": ("Narayanpet", "https://www.tspolice.gov.in/narayanpet/know-your-ps"),
    "Vikarabad": ("Vikarabad", "https://www.tspolice.gov.in/vikarabad/know-your-ps"),
    "Komuram Bheem Asifabad": ("Kumuram Bheem Asifabad", "https://www.tspolice.gov.in/komuram-bheem-asifabad/know-your-ps"),
    "Future City": (None, "https://www.tspolice.gov.in/future-city/know-your-ps"),
    "Sangareddy": ("Sangareddy", SRC),
    "Medak": ("Medak", SRC),
    "Mahabubnagar": ("Mahabubnagar", SRC),
    "Nirmal": ("Nirmal", "https://www.tspolice.gov.in/nirmal/know-your-ps"),
    "Ramagundam": (None, "https://www.tspolice.gov.in/ramagundam/know-your-ps"),
    "Rajanna Sircilla": ("Rajanna Sircilla", "https://www.tspolice.gov.in/rajanna-sircilla/know-your-ps"),
    "J.Bhupalpally": ("Jayashankar Bhupalapally", "https://www.tspolice.gov.in/jayashankar-bhupalpally/know-your-ps"),
    "Mulugu": ("Mulugu", "https://www.tspolice.gov.in/mulugu/know-your-ps"),
    "Mahabubabad": ("Mahabubabad", "https://www.tspolice.gov.in/mahabubabad/know-your-ps"),
    "Nagarkurnool": ("Nagarkurnool", "https://www.tspolice.gov.in/nagarkurnool/know-your-ps"),
    "Wanaparthy": ("Wanaparthy", "https://www.tspolice.gov.in/wanaparthy/know-your-ps"),
    "Jogulamba Gadwal": ("Jogulamba Gadwal", "https://www.tspolice.gov.in/jogulamba-gadwal/know-your-ps"),
}
# Commissionerates spanning districts: (address regex -> district) in order; else fallback by ACP/SDPO + note
MULTI = {
    "Warangal": ([(r"jangaon", "Jangoan"), (r"hana?m?konda|hanakonda", "Hanumakonda"), (r"warangal", "Warangal")],
                 [(r"jangaon|ghanpur", "Jangoan"), (r"kazipet|hanamkonda|parkal", "Hanumakonda")], "Warangal"),
    # Ramagundam commissionerate = Peddapalli + Mancherial districts; DCP zone printed per station
    "Ramagundam": ([(r"mancherial", "Mancherial"), (r"peddapall?i", "Peddapalli")],
                   [(r"mancherial", "Mancherial"), (r"peddapall?i", "Peddapalli")], "Peddapalli"),
    # Future City commissionerate: every printed address is Ranga Reddy district, except rows below (fallback, noted)
    "Future City": ([(r"ranga ?reddy", "Ranga Reddy")], [], "Ranga Reddy",
                    "पते में ज़िला रंगारेड्डी साफ़ नहीं (हैदराबाद डाक पता या पता नहीं छपा); यूनिट फ़्यूचर सिटी के हिसाब से रंगारेड्डी में रखा (जाँच बाकी) / district Ranga Reddy not clear from the address (Hyderabad postal address or none printed); placed in Ranga Reddy by police unit Future City (to be checked)"),
}
# numbers the browser report itself flags as likely site errors
SUSPECT = {"8471266410": "printed with 847 prefix (other Siddipet numbers are 87126...), likely a site error",
           "8471266412": "printed with 847 prefix (other Siddipet numbers are 87126...), likely a site error",
           "9712670532": "Rebbena officer phone printed 97126...; all other KB Asifabad numbers are 87126705xx, likely a site typo"}
# emails held: typo domain / personal-looking name not matching the printed SHO
HOLD_EM = {"naini.madhukar@gmail.com": "personal-looking gmail name, not the printed SHO (E Srikanth); held",
           "sho-spur.add@gamil.com": "email printed with 'gamil.com' typo; not added"}
ST = "Telangana"
stats = collections.Counter()
held, log = [], []


def d10(p):
    return re.sub(r"\D", "", str(p))[-10:]


def phone_ok(p):
    d = re.sub(r"\D", "", str(p))
    return (len(d) == 10 and d[0] in "6789") or (len(d) == 11 and d[0] == "0")


def note(r, s):
    if s not in r.get("t", ""):
        r["t"] = (r["t"] + "; " if r.get("t") else "") + s


EM = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
ROMAN = {"i": "1", "ii": "2", "ll": "2", "iii": "3", "iv": "4", "v": "5", "vi": "6"}


def clean_station(s, dist=""):
    s = re.sub(r"^SHO\s+", "", s.strip())
    s = re.sub(r"^WPS\b", "Women", s)
    s = re.sub(r"^Woman\b", "Women", s)
    s = re.sub(r"\bTrafic\b", "Traffic", s)
    s = re.sub(r"\bTn\b", "Town", s)
    s = re.sub(r"\bNZB\b", "Nizamabad", s)
    s = re.sub(r"\(Stn\)", "Station-Ghanpur-mark", s)
    s = re.sub(r"Women Police Station\s*-\s*(I+)\s*\((\w+)\)", r"Women \1 \2", s)
    s = re.sub(r"\(.*?\)", "", s).strip()
    s = re.sub(r"\b(Police Station|PS)\b", " ", s, flags=re.I)
    s = re.sub(r"\brural\b", "Rural", s)
    s = re.sub(r"Town-(I|II|III|IV|V|VI)\b", r"Town \1", s)
    s = re.sub(r"\s+", " ", s).strip()
    if s.endswith("Station-Ghanpur-mark"):
        s = "Station " + s.replace("Station-Ghanpur-mark", "").strip()
    if s in ("Women", "Traffic", "CCS") and dist:
        s = f"{s} {dist}"
    return s
    s = re.sub(r"\b(PS|Ps|ps|Police Station)\s*$", "", s).strip()
    s = re.sub(r"\bll\b", "II", s)
    s = re.sub(r"\bTN\b", "Town", s)
    return s


def core(s):
    s = s.lower()
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"\b(police|station|ps|sho|the|of|thana|in-?charge|house|officer|upps|ups|new)\b", " ", s)
    s = re.sub(r"\b(i|ii|ll|iii|iv|v|vi)\b", lambda m: ROMAN[m.group(1)], s)
    s = s.replace("tn", "town") if re.search(r"\btn\b", s) else s
    return re.sub(r"[^a-z0-9]", "", s)


def desig(d):
    x = d.lower()
    if "reserve" in x:
        return "Reserve Sub-Inspector of Police", "रिज़र्व सब-इंस्पेक्टर"
    if "circle" in x or x.strip() == "cip":
        return "Circle Inspector of Police", "सर्किल इंस्पेक्टर (पुलिस निरीक्षक)"
    if re.search(r"\bsub[- ]?inspector|\bsip\b|\bsi\b", x):
        return "Sub-Inspector of Police", "पुलिस उप-निरीक्षक"
    if "inspector" in x or re.search(r"\bcip\b", x):
        return "Inspector of Police", "पुलिस निरीक्षक"
    return d, hi_from_en(d)


LET = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ", ["ए", "बी", "सी", "डी", "ई", "एफ़", "जी", "एच", "आई", "जे", "के", "एल", "एम", "एन", "ओ", "पी", "क्यू", "आर", "एस", "टी", "यू", "वी", "डब्ल्यू", "एक्स", "वाई", "ज़ेड"]))


def name_hi(n):
    """Person name -> Hindi: initials spelled as letters (hi_from_en would translate E./N. as words)."""
    out = []
    for w in re.sub(r"\.(?=\S)", ". ", n).split():
        b = w.rstrip(".")
        if len(b) == 1 and b.upper() in LET:
            out.append(LET[b.upper()])
        elif b.upper() in ("CH", "SK", "MD", "BV", "KV", "GV") and len(b) == 2:
            out.append("".join(LET[c] for c in b.upper()) if b.upper() not in ("MD",) else "मो.")
        else:
            out.append(hi_from_en(b))
    return " ".join(out)


def station_hi(name):
    s = re.sub(r"\b(I|II|III|IV|V|VI)\b", lambda m: ROMAN[m.group(1).lower()], name)
    rep = {"Town": "टाउन", "Rural": "ग्रामीण", "Traffic": "ट्रैफ़िक", "Women": "महिला", "women": "महिला", "CCS": "सीसीएस", "Colony": "कॉलोनी", "Sagar": "सागर", "Urban": "शहरी", "Station": "स्टेशन", "University": "यूनिवर्सिटी", "Campus": "कैंपस", "Mills": "मिल्स"}
    out = []
    for w in s.split():
        out.append(rep.get(w) or hi_from_en(w))
    return " ".join(out)


# ---------- parse input ----------
rows = []
for f in sorted(glob.glob(f"{LB}/telangana-sho-batch*.txt")):
    for line in open(f):
        c = [x.strip() for x in line.strip().split("|")]
        if len(c) != 11 or c[0] not in UNIT:
            continue
        c = ["" if x.lower().startswith("not printed") else x for x in c]
        unit, stn, sdpo, circ, oname, dz, p1, p2, ll, em, addr = c
        dist, url = UNIT[unit]
        place_note = ""
        if unit in MULTI:
            byaddr, byacp, dflt = MULTI[unit][:3]
            dist = next((d for rx, d in byaddr if re.search(rx, addr, re.I)), None)
            if not dist:
                dist = next((d for rx, d in byacp if re.search(rx, sdpo + " " + stn, re.I)), dflt)
                place_note = MULTI[unit][3] if len(MULTI[unit]) > 3 else "ज़िला पते से साफ़ नहीं, ACP/DCP क्षेत्र से रखा (जाँच बाकी) / district not clear from the address, placed by ACP/DCP area (to be checked)"
        r = {"_unit": unit, "_raw": stn, "_k": f"{ST}|{dist}", "_url": url, "_sdpo": sdpo, "_circ": circ, "_pn": place_note}
        r["_stn"] = clean_station(stn, dist)
        r["_o"], r["_dz"] = oname, dz
        r["_p"] = []
        for p in (p1, p2, ll):
            for q in re.split(r"[,/]", p):
                q = q.strip()
                if q and d10(q) not in {d10(x) for x in r["_p"]}:
                    r["_p"].append(q)
        m = EM.search(em or "")
        r["_e"] = m.group(0) if m else ""
        r["_emraw"] = em
        r["_a"] = addr
        rows.append(r)
        stats["station_rows_read"] += 1
# drop exact duplicate stations (same unit+station) when the same batch is read twice
seen, uniq = set(), []
for r in rows:
    key = (r["_k"], core(r["_stn"]))
    if key in seen:
        stats["dup_input_skipped"] += 1; continue
    seen.add(key); uniq.append(r)
rows = uniq

dl = []
for f in sorted(glob.glob(f"{LB}/telangana-district-level-batch*.json")):
    for x in json.load(open(f)):
        dist, url = UNIT[x["unit"]]
        dl.append(dict(x, _k=f"{ST}|{dist}", _url=url))
        stats["district_rows_read"] += 1

# ---------- earlier held lists ----------
OLD_HELD = set()
for hf in ["held-r3b", "held-r4", "held-r5", "held-r6", "held-r7"]:
    for h_ in json.load(open(f"{H}/workspace/jdr-work/office-map/{hf}.json")):
        nums = h_.get("number")
        nums = nums if isinstance(nums, list) else ([nums] if nums else [])
        if h_.get("row"):
            nums += list(h_["row"].get("p") or [])
        for p in nums:
            if len(re.sub(r"\D", "", str(p))) >= 10:
                OLD_HELD.add(d10(p))

# ---------- shared within batch (2+ different stations) ----------
pn, en = collections.defaultdict(set), collections.defaultdict(set)
for r in rows:
    for p in r["_p"]:
        pn[d10(p)].add((r["_k"], core(r["_stn"])))
    if r["_e"]:
        en[r["_e"].lower()].add((r["_k"], core(r["_stn"])))
SH_P = {p for p, v in pn.items() if len(v) > 1}
SH_E = {e for e, v in en.items() if len(v) > 1}

# ---------- base ----------
base = {}
for f in sorted(glob.glob(f"{OFF}/telangana*.json")):
    bn = os.path.basename(f)
    if bn.endswith(f".{OUTX}.json"):
        continue
    base[bn] = json.load(open(f))
allnum = collections.defaultdict(list)   # d10 -> [(bn,k,i)]
allem = collections.defaultdict(list)
for f in sorted(glob.glob(f"{OFF}/*.json")):
    bn = os.path.basename(f)
    if bn.startswith("_") or bn.endswith(f".{OUTX}.json"):
        continue
    x = base.get(bn) or json.load(open(f))
    for k, v in x.items():
        if isinstance(v, list):
            for i, er in enumerate(v):
                for p in er.get("p") or []:
                    if len(re.sub(r"\D", "", str(p))) >= 10:
                        allnum[d10(p)].append((bn, k, i))
                if er.get("e"):
                    allem[er["e"].strip().lower()].append((bn, k, i))


def is_station_row(er):
    s = " ".join(str(er.get(x) or "") for x in ("n", "nE", "nH"))
    return bool(re.search(r"police station|\bps\b|\bsho\b|थाना", s, re.I))


def phon(c):
    x = re.sub(r"\d", "", c)
    for a, b in (("pally", "palli"), ("y", "i"), ("dh", "d"), ("th", "t"), ("bh", "b"), ("kh", "k"), ("w", "v"), ("ee", "i"), ("oo", "u")):
        x = x.replace(a, b)
    return re.sub(r"(.)\1+", r"\1", x)


def digs(c):
    return re.sub(r"\D", "", c)


def tokset(n):
    n = re.sub(r"\(.*?\)", " ", n.lower())
    w = [ROMAN.get(t, t) for t in re.findall(r"[a-z0-9]+", n)]
    return frozenset(t for t in w if t not in {"police", "station", "ps", "sho", "of", "the"})


# same office already on the map under a non-"police station" name (checked by hand 2026-12-09)
MANUAL = {("Telangana|Mahabubnagar", "Central Crime Station"): "CCS (Central Crime Station) Mahabubnagar",
          ("Telangana|Mahabubnagar", "Traffic Mahabubnagar"): "Circle Inspector, Mahabubnagar Traffic",
          ("Telangana|Mahabubabad", "Mahabubabad Town"): "Inspector, Mahabubabad Town"}


def find_match(r):
    k = r["_k"]; c = core(r["_stn"])
    mn = MANUAL.get((k, r["_stn"]))
    if mn:
        for bn, x in base.items():
            for i, er in enumerate(x.get(k) or []):
                if er.get("n") == mn or er.get("nE") == mn:
                    return (bn, i, er)
    if not c:
        return None
    cands = []
    for bn, x in base.items():
        for i, er in enumerate(x.get(k) or []):
            if is_station_row(er):
                ec = core(er.get("nE") or er.get("n") or "")
                if ec:
                    cands.append((bn, i, er, ec))
    alt = core(re.sub(r"^(Women|Traffic|CCS) .*$", r"\1", r["_stn"]))
    for bn, i, er, ec in cands:  # exact
        if ec == c or (alt != c and ec == alt):
            return (bn, i, er)
    ts = tokset(r["_stn"])
    for bn, i, er, ec in cands:  # same words, other order (e.g. "Traffic Police Station Khammam")
        if ts and tokset(er.get("nE") or er.get("n") or "") == ts:
            return (bn, i, er)
    for p in r["_p"]:  # same unique number on a station row with a similar name (existing digits empty or equal)
        if d10(p) in SH_P:
            continue
        for bn, i, er, ec in cands:
            if any(d10(q) == d10(p) for q in er.get("p") or []) and (digs(ec) in ("", digs(c))) and \
                    difflib.SequenceMatcher(None, phon(ec), phon(c)).ratio() >= 0.6:
                return (bn, i, er)
    for bn, i, er, ec in cands:  # same digits + close spelling
        if digs(ec) == digs(c) and ec[0] == c[0] and difflib.SequenceMatcher(None, phon(ec), phon(c)).ratio() >= 0.9:
            return (bn, i, er)
    return None


new_rows = collections.defaultdict(list)
touched = set()
for r in rows:
    k = r["_k"]
    stn = r["_stn"]
    m = find_match(r)
    mid = (m[0], k, m[1]) if m else None
    # phones
    ps = []
    for p in r["_p"]:
        if not phone_ok(p):
            held.append({"why": "wrong_length", "key": k, "n": stn, "number": p}); stats["held_wrong_length"] += 1; continue
        if d10(p) in SUSPECT:
            held.append({"why": "suspect_number_as_printed", "key": k, "n": stn, "number": p, "detail": SUSPECT[d10(p)]}); stats["held_suspect_number"] += 1; continue
        if d10(p) in SH_P:
            held.append({"why": "printed_for_two_stations", "key": k, "n": stn, "number": p}); stats["held_two_stations_phone"] += 1; continue
        if d10(p) in OLD_HELD:
            held.append({"why": "held_earlier_again", "key": k, "n": stn, "number": p}); stats["held_earlier_again"] += 1; continue
        others = [o for o in allnum.get(d10(p), []) if o != mid]
        if others:
            held.append({"why": "number_on_map_for_other_office", "key": k, "n": stn, "number": p,
                         "other": [base.get(o[0], {}).get(o[1], [{}])[o[2]].get("n") if o[0] in base else o[1] for o in others][:3]})
            stats["held_on_map_other_office"] += 1; continue
        ps.append(p)
    # email
    e = r["_e"]
    if r["_emraw"] and re.search(r"\.gov\.on\b", r["_emraw"]):
        held.append({"why": "email_typo_on_page", "key": k, "n": stn, "email_as_reported": r["_emraw"]}); stats["held_email_typo"] += 1; e = ""
        r["_emnote"] = "पेज पर ईमेल में टाइपो है, इसलिए नहीं जोड़ा / the email on the page has a typo, not added"
    elif r["_emraw"] and r["_emraw"].strip().lower() in HOLD_EM:
        held.append({"why": "email_doubtful_as_printed", "key": k, "n": stn, "email_as_reported": r["_emraw"], "detail": HOLD_EM[r["_emraw"].strip().lower()]})
        stats["held_email_doubtful"] += 1; e = ""
        r["_emnote"] = "पेज पर छपा ईमेल संदिग्ध है (टाइपो/निजी नाम), इसलिए नहीं जोड़ा / the email printed on the page looks doubtful (typo or personal name), not added"
    elif e and e.lower() in SH_E:
        held.append({"why": "email_printed_for_two_stations", "key": k, "n": stn, "email": e}); stats["held_two_stations_email"] += 1; e = ""
    elif e and [o for o in allem.get(e.lower(), []) if o != mid]:
        held.append({"why": "email_on_map_for_other_office", "key": k, "n": stn, "email": e}); stats["held_email_other_office"] += 1; e = ""
    dE, dH = desig(r["_dz"]) if r["_dz"] else ("", "")
    oE = f"{r['_o']} ({dE})" if r["_o"] and dE else (r["_o"] or "")
    oH = f"{name_hi(r['_o'])} ({dH})" if r["_o"] and dH else (name_hi(r["_o"]) if r["_o"] else "")
    nE = f"Police Station {stn} (SHO)"
    nH = f"थाना {station_hi(stn)} (थाना प्रभारी)"
    grp = ", ".join(x for x in (r["_sdpo"], r["_circ"]) if x)
    notes = []
    if grp:
        notes.append(f"{hi_from_en(grp)} / {grp}")
    notes.append(f"यूनिट / unit: {r['_unit']}")
    notes.append("तेलंगाना पुलिस 'Know Your PS' थाना प्रभारी पेज, 09.12.2026 को पढ़ा; पेज पर तारीख नहीं / Telangana Police 'Know Your PS' SHO page, read 09.12.2026; page shows no date")
    if re.search(r"@(gmail|yahoo|rediffmail)\.", e or "", re.I):
        notes.append("यह जीमेल पता सरकारी पेज पर थाने के ईमेल के रूप में छपा है / this gmail address is printed as the station email on the official page")
    if r.get("_emnote"):
        notes.append(r["_emnote"])
    if r["_raw"] != stn and re.search(r"\bll\b|\bTN\b|\bTn\b|Trafic", r["_raw"]):
        notes.append(f"पेज पर नाम: {r['_raw']} / name as printed: {r['_raw']}")
    if r["_pn"]:
        notes.append(r["_pn"])
    if e and re.match(r"(ci|acp|sdpo|dsp)-", e, re.I):
        notes.append("यह ईमेल पेज पर थाने के लिए छपा है, पर पते से यह सर्कल/उपमंडल अधिकारी का लगता है / this email is printed for the station but its address looks like the circle/sub-division officer's")
    if not ps or not e:
        if any(h_["key"] == k and h_["n"] == stn and "two_stations" in h_["why"] for h_ in held):
            notes.append("कुछ नंबर/ईमेल दूसरे थाने के लिए भी छपे हैं, इसलिए रोके गए / some numbers or emails are printed for another station too, so they are held")
    if not ps and not e and not (r["_o"] or r["_a"]):
        stats["dropped_no_contact"] += 1; log.append(("drop", k, stn)); continue
    if not ps and not e:
        stats["added_without_contact"] += 1
    if m:
        bn, i, er = m
        er = dict(er)
        ep = {d10(p) for p in er.get("p") or []}
        add = [p for p in ps if d10(p) not in ep]
        if add:
            er["p"] = (er.get("p") or []) + add
        if e:
            if not er.get("e"):
                er["e"] = e
            elif er["e"].strip().lower() != e.lower():
                note(er, f"दूसरा ईमेल / second email: {e}")
        if r["_o"]:
            old = er.get("o")
            if old and re.sub(r"\W", "", old.lower()) not in re.sub(r"\W", "", oE.lower()):
                note(er, f"पुरानी सूची में नाम / name in older list: {old}")
            er["o"], er["oH"] = oE, oH
        if r["_a"] and not er.get("a"):
            er["a"] = r["_a"]; er.pop("aH", None)
        if r["_a"] and er.get("a") and len(r["_a"]) > len(er["a"]) + 10:
            er["a"] = r["_a"]; er.pop("aH", None)
        ss = list(er.get("s") or [])
        if r["_url"] not in ss:
            ss.append(r["_url"])
        er["s"] = ss
        er["f"] = TODAY
        note(er, f"{TODAY}: तेलंगाना पुलिस थाना प्रभारी पेज से अपडेट / updated from the official Telangana Police SHO page")
        base[bn][k][i] = er
        touched.add(bn)
        stats["merged_into_existing"] += 1
        log.append(("merge", k, stn, er.get("n")))
        continue
    nr = {"n": nE, "nH": nH, "d": "पुलिस"}
    if oE:
        nr["o"], nr["oH"] = oE, oH
    if ps:
        nr["p"] = ps
    if e:
        nr["e"] = e
    if r["_a"]:
        nr["a"] = r["_a"]
    nr["s"] = [r["_url"]]
    nr["t"] = "; ".join(notes)
    nr["f"] = TODAY
    nr["lu"] = ""
    new_rows[k].append(nr)
    stats["added"] += 1

# ---------- district-level labelled numbers ----------
for x in dl:
    k = x["_k"]
    ps = []
    for p in x["p"]:
        if d10(p) in OLD_HELD:
            held.append({"why": "held_earlier_again", "key": k, "n": x["n"], "number": p}); continue
        if allnum.get(d10(p)) or d10(p) in pn:
            stats["district_number_already_on_map_skipped"] += 1; log.append(("skip_dl_on_map", k, x["n"], p)); continue
        ps.append(p)
    if not ps:
        continue
    nr = {"n": x["n"], "nH": x["nH"], "d": "पुलिस", "p": ps}
    if x.get("a"):
        nr["a"] = x["a"]
    nr["s"] = [x["_url"]]
    nr["t"] = "तेलंगाना पुलिस पेज के नीचे छपा ज़िले का नंबर, 09.12.2026 को पढ़ा / district number printed in the Telangana Police page footer, read 09.12.2026"
    nr["f"] = TODAY
    nr["lu"] = ""
    new_rows[k].append(nr)
    stats["district_rows_added"] += 1

if os.environ.get("DRY"):
    json.dump({"held": held, "log": log}, open("/tmp/r7b-dry.json", "w"), ensure_ascii=False, indent=1)
    print(dict(stats)); print(collections.Counter(h["why"] for h in held)); sys.exit(0)
for bn in sorted(touched):
    json.dump(base[bn], open(f"{OFF}/{bn}", "w"), ensure_ascii=False, indent=1)
for old in glob.glob(f"{OFF}/*.{OUTX}.json"):
    os.remove(old)
if new_rows:
    json.dump(dict(new_rows), open(f"{OFF}/telangana.{OUTX}.json", "w"), ensure_ascii=False, indent=1)
print(dict(stats))
print("held", collections.Counter(h["why"] for h in held))
print("touched", sorted(touched))
print("added by district", {k: len(v) for k, v in new_rows.items()})
json.dump(held, open(f"{H}/workspace/jdr-work/office-map/held-r7b.json", "w"), ensure_ascii=False, indent=1)
json.dump({"stats": dict(stats), "held_counts": dict(collections.Counter(h["why"] for h in held)), "touched": sorted(touched),
           "added_by_district": {k: len(v) for k, v in new_rows.items()}, "log": log},
          open(f"{H}/workspace/jdr-work/office-map/merge-fill-r7b-stats.json", "w"), ensure_ascii=False, indent=1)

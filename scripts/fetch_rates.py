#!/usr/bin/env python3
"""Build rates.json for the JDR top strip. Python stdlib only.

Sources (all free, reuse allowed):
  * USD->INR : European Central Bank euro reference rates (eurofxref-daily.xml).
               USD/INR = (INR per EUR) / (USD per EUR). This is a CALCULATED cross rate,
               labelled as such. (FBIL/RBI reference rate NOT used: FBIL terms forbid
               republishing without written consent.)
  * Gold/Silver: gold-api.com international spot price in USD per troy ounce
               (terms: free, commercial use allowed). Converted to Rs per 10 g / per kg
               with the ECB-derived USD/INR, then Indian import duty (DUTY, 15%) added
               -> "estimated Indian price" before 3% GST and making charges. Calibrated
               against IBJA benchmarks (gold within ~1%, silver within ~2%); labelled
               as an estimate on the site.
               (IBJA rates NOT used: IBJA forbids publishing its rates on a website
               without written permission.)
  * Small savings: static savings.json (quarterly government notification).
Rules: never write a number that failed sanity checks; keep the previous good value
with its OLD date (the site hides anything older than 3 days)."""
import json, os, sys, datetime, urllib.request, xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.environ.get("RATES_OUT", os.path.join(ROOT, "rates.json"))
SAV = os.environ.get("SAVINGS_IN", os.path.join(ROOT, "savings.json"))
OFFLINE = os.environ.get("RATES_OFFLINE")  # dir with ecb.xml, xau.json, xag.json for tests
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
OZ = 31.1034768
# Indian customs duty on gold & silver bars (in force from 13 May 2026):
# 10% basic customs duty + 5% AIDC = 15% (Customs Notifications 15/2026 and 16/2026, dated 12 May 2026).
# Re-check after every Union Budget / customs notification and edit here (or env IMPORT_DUTY).
DUTY = float(os.environ.get("IMPORT_DUTY", "0.15"))
DUTY_NOTE_HI = "15% आयात शुल्क (10% मूल सीमा शुल्क + 5% AIDC, 13 मई 2026 से)"
DUTY_NOTE_EN = "15% import duty (10% basic customs duty + 5% AIDC, since 13 May 2026)"
UA = {"User-Agent": "JDR-rates/1.0 (+https://janduniyareport.blogspot.com)"}

def get(url, name):
    if OFFLINE:
        with open(os.path.join(OFFLINE, name), "rb") as f:
            return f.read()
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        if r.status != 200:
            raise RuntimeError("HTTP %s" % r.status)
        return r.read(200_000)

def ecb_usd_inr():
    raw = get("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", "ecb.xml")
    root = ET.fromstring(raw)
    day, rates = None, {}
    for c in root.iter():
        if c.tag.endswith("Cube"):
            if c.get("time"): day = c.get("time")
            if c.get("currency"): rates[c.get("currency")] = float(c.get("rate"))
    if not day or "USD" not in rates or "INR" not in rates:
        raise ValueError("ECB file missing USD/INR")
    v = rates["INR"] / rates["USD"]
    if not (60 < v < 150):
        raise ValueError("USD/INR out of range: %r" % v)
    datetime.date.fromisoformat(day)
    return round(v, 2), day

def spot(sym):
    raw = get("https://api.gold-api.com/price/" + sym, sym.lower() + ".json")
    d = json.loads(raw)
    p = float(d["price"])
    ts = d.get("updatedAt") or d.get("updated_at")
    if ts:
        t = datetime.datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(IST)
    else:
        t = datetime.datetime.now(IST)
    return p, t

def main():
    now = datetime.datetime.now(IST)
    try:
        prev = json.load(open(OUT, encoding="utf-8"))
    except Exception:
        prev = {}
    out = {"generated_at": now.isoformat(timespec="minutes"), "items": dict(prev.get("items", {}))}
    errors = []
    fx = None
    try:
        v, day = ecb_usd_inr()
        fx = v
        out["items"]["usd"] = {"value": v, "unit": "INR per USD", "as_of": day,
            "source_hi": "यूरोपीय सेंट्रल बैंक (ECB) की संदर्भ दर से गणना",
            "source_en": "Calculated from European Central Bank (ECB) reference rates",
            "source_url": "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html"}
    except Exception as e:
        errors.append("usd: %s" % e)
    if fx:
        for sym, key in (("XAU", "gold"), ("XAG", "silver")):
            try:
                p, t = spot(sym)
                if key == "gold":
                    if not (1000 < p < 10000): raise ValueError("gold USD/oz out of range %r" % p)
                    intl = p * fx / OZ * 10
                    g24 = intl * (1 + DUTY)
                    item = {"g24_10g": round(g24), "g22_10g": round(g24 * 0.916), "intl_24_10g": round(intl)}
                    if not (50000 < g24 < 400000): raise ValueError("gold INR out of range")
                else:
                    if not (5 < p < 300): raise ValueError("silver USD/oz out of range %r" % p)
                    intl = p * fx / OZ * 1000
                    kg = intl * (1 + DUTY)
                    if not (30000 < kg < 700000): raise ValueError("silver INR out of range")
                    item = {"kg": round(kg), "intl_kg": round(intl)}
                item.update({"usd_oz": round(p, 2), "fx_used": fx, "as_of": t.date().isoformat(),
                    "time_ist": t.strftime("%H:%M"),
                    "estimate": True, "duty": DUTY, "gst_extra_pct": 3,
                    "source_hi": "अनुमानित भारतीय भाव: अंतरराष्ट्रीय भाव (gold-api.com) × डॉलर रेट (ECB) + " + DUTY_NOTE_HI + "। 3% GST और बनवाई अलग।",
                    "source_en": "Estimated Indian price: international spot (gold-api.com) x dollar rate (ECB) + " + DUTY_NOTE_EN + ". 3% GST and making charges extra.",
                    "source_url": "https://gold-api.com/"})
                out["items"][key] = item
            except Exception as e:
                errors.append("%s: %s" % (key, e))
    try:
        s = json.load(open(SAV, encoding="utf-8"))
        s.pop("_note", None)
        out["items"]["savings"] = s
    except Exception as e:
        errors.append("savings: %s" % e)
    out["errors"] = errors
    tmp = OUT + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    os.replace(tmp, OUT)
    print(json.dumps(out, ensure_ascii=False)[:600])
    for e in errors: print("WARN", e, file=sys.stderr)

if __name__ == "__main__":
    main()

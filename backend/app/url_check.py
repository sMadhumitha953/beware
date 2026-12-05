"""Rule-based checks on a URL's text. The URL is NEVER visited or fetched."""

import ipaddress
import re
from typing import Dict, List, Optional
from urllib.parse import unquote, urlsplit

MAX_URL_CHARS = 2048

# Brand keyword -> official registered domains.
OFFICIAL_DOMAINS: Dict[str, List[str]] = {
    "sbi": ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "sbicard.com"],
    "hdfc": ["hdfcbank.com", "hdfc.com", "hdfcbank.bank.in"],
    "icici": ["icicibank.com", "icicibank.bank.in"],
    "axis": ["axisbank.com"],
    "kotak": ["kotak.com"],
    "rbi": ["rbi.org.in"],
    "paypal": ["paypal.com"],
    "amazon": ["amazon.com", "amazon.in", "amazon.co.uk"],
    "flipkart": ["flipkart.com"],
    "paytm": ["paytm.com"],
    "phonepe": ["phonepe.com"],
    "google": ["google.com", "google.co.in", "google.co.uk"],
    "apple": ["apple.com"],
    "icloud": ["icloud.com"],
    "microsoft": ["microsoft.com"],
    "outlook": ["outlook.com", "live.com"],
    "netflix": ["netflix.com"],
    "whatsapp": ["whatsapp.com"],
    "facebook": ["facebook.com"],
    "instagram": ["instagram.com"],
    "irctc": ["irctc.co.in"],
    "uidai": ["uidai.gov.in"],
    "aadhaar": ["uidai.gov.in"],
    "incometax": ["incometax.gov.in"],
    "indiapost": ["indiapost.gov.in"],
    "fedex": ["fedex.com"],
    "dhl": ["dhl.com"],
    "royalmail": ["royalmail.com"],
    "hmrc": ["gov.uk"],
    "barclays": ["barclays.co.uk", "barclays.com"],
    "lloyds": ["lloydsbank.com"],
    "hsbc": ["hsbc.com", "hsbc.co.uk", "hsbc.co.in"],
}

MULTI_PART_SUFFIXES = {
    "co.in", "gov.in", "org.in", "net.in", "ac.in", "nic.in", "bank.in", "firm.in", "gen.in", "ind.in",
    "co.uk", "org.uk", "gov.uk", "ac.uk", "me.uk", "ltd.uk", "plc.uk",
    "com.au", "net.au", "org.au", "gov.au", "co.nz", "com.sg", "com.my", "co.za", "com.br",
}

SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly", "is.gd", "ow.ly", "shorturl.at",
    "tiny.cc", "buff.ly", "rebrand.ly", "t.ly", "s.id", "v.gd", "shorte.st", "bitly.com", "lnkd.in",
}

FREE_HOSTS = {
    "weebly.com", "wixsite.com", "blogspot.com", "000webhostapp.com", "firebaseapp.com", "web.app",
    "pages.dev", "netlify.app", "vercel.app", "github.io", "glitch.me", "ngrok.io", "ngrok-free.app",
    "herokuapp.com", "sites.google.com", "wordpress.com", "godaddysites.com", "square.site", "replit.app",
}

RISKY_TLDS = {
    "xyz", "top", "info", "click", "live", "icu", "online", "site", "buzz", "monster", "cyou", "rest",
    "shop", "support", "loan", "win", "bid", "work", "cfd", "sbs", "quest", "tk", "ml", "ga", "cf", "gq",
}

SUSPICIOUS_WORDS = [
    "login", "verify", "verification", "kyc", "update", "secure", "account", "otp", "reward", "prize",
    "claim", "free", "gift", "bonus", "refund", "wallet", "unlock", "suspend", "blocked", "confirm",
    "lucky", "winner", "bank", "banking", "cashback", "support", "helpdesk", "billing", "payment", "pay",
]

LOOKALIKE_MAP = str.maketrans({"0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s"})

URL_IN_TEXT = re.compile(
    r"(?i)\b((?:https?://|www\.)[^\s<>\"']+|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+"
    r"(?:com|in|co|net|org|info|xyz|top|click|live|icu|online|site|shop|link|ly|gl|me|uk|io|app|support|tk)"
    r"(?:/[^\s<>\"']*)?)"
)

SEVERITY_POINTS = {"high": 30, "medium": 15, "low": 7}


def registered_domain(host: str) -> str:
    labels = host.split(".")
    for fh in FREE_HOSTS:
        if host.endswith("." + fh) and len(labels) > len(fh.split(".")):
            return ".".join(labels[-(len(fh.split(".")) + 1):])
    if len(labels) >= 3 and ".".join(labels[-2:]) in MULTI_PART_SUFFIXES:
        return ".".join(labels[-3:])
    return ".".join(labels[-2:])


def _is_official(reg: str, host: str, officials: List[str]) -> bool:
    return any(reg == o or host == o or host.endswith("." + o) for o in officials)


def _level(score: int) -> str:
    if score >= 75:
        return "Critical"
    if score >= 50:
        return "High"
    if score >= 25:
        return "Medium"
    return "Low"


def normalise_url(raw: str) -> str:
    url = raw.strip().strip("<>\"'()[]")
    url = re.sub(r"\s+", "", url)
    # Undo common "defanging": hxxp, [.] , (dot)
    url = re.sub(r"(?i)^hxxp", "http", url).replace("[.]", ".").replace("(.)", ".").replace("(dot)", ".")
    if not re.match(r"(?i)^[a-z][a-z0-9+.-]*://", url):
        url = "http://" + url if not url.lower().startswith("http") else url
    return url


def check_url(raw: str) -> Dict:
    """Return rule-based warning signs for one URL string. Never makes a network request."""
    url = normalise_url(raw)
    flags: List[Dict[str, str]] = []

    def flag(fid: str, severity: str, title: str, detail: str) -> None:
        if not any(f["id"] == fid for f in flags):
            flags.append({"id": fid, "severity": severity, "title": title, "detail": detail})

    try:
        parts = urlsplit(url)
        host = (parts.hostname or "").lower().rstrip(".")
        port: Optional[int] = parts.port
    except ValueError:
        return _result(raw, url, "", "", [{
            "id": "malformed", "severity": "high", "title": "Broken or disguised address",
            "detail": "This address is not written like a normal website address, which can be a trick to hide where it goes.",
        }])

    scheme = parts.scheme.lower()
    if not host or "." not in host and not _is_ip(host):
        raise ValueError("That doesn't look like a website address. Please paste the full link, e.g. example.com/page.")

    if scheme not in ("http", "https"):
        flag("scheme", "high", "Unusual link type",
             f"This link starts with “{scheme}:”, not a normal web address. It could run something on your device.")

    if parts.username or "@" in parts.netloc:
        flag("userinfo", "high", "Hidden real address",
             "The link contains an “@” sign. Everything before it is ignored, so the real website is different from what it seems.")

    reg = ""
    if _is_ip(host):
        flag("ip", "high", "Numbers instead of a name",
             "This link uses a number (IP address) instead of a website name. Real banks and companies use proper names.")
    else:
        try:
            decoded = host.encode("ascii").decode("idna") if "xn--" in host else host
        except UnicodeError:
            decoded = host
        if "xn--" in host or any(ord(c) > 127 for c in decoded):
            flag("punycode", "high", "Look-alike letters",
                 f"The address uses special characters that can look like normal letters ({decoded}). This is a common way to copy real websites.")
        reg = registered_domain(host)
        known_official = any(_is_official(reg, host, o) for o in OFFICIAL_DOMAINS.values())
        tld = host.rsplit(".", 1)[-1]
        tokens = [t for t in re.split(r"[.\-_]", host) if t]
        reg_tokens = [t for t in re.split(r"[.\-_]", reg.split(".")[0]) if t]

        # Brand impersonation / look-alike spelling.
        for brand, officials in OFFICIAL_DOMAINS.items():
            if _is_official(reg, host, officials):
                continue
            exact = brand in tokens or (len(brand) >= 5 and brand in host.replace("-", "").replace(".", ""))
            lookalike = not exact and any(
                t != brand and t.translate(LOOKALIKE_MAP) == brand for t in tokens
            )
            official_labels = {o.split(".")[0] for o in officials}
            embedded = any(t in official_labels for t in tokens)
            if embedded and not exact:
                flag(f"brand-{brand}", "high", f"Uses {brand.upper() if len(brand) <= 4 else brand.title()}'s name in a fake address",
                     f"The address contains the real name “{next(t for t in tokens if t in official_labels)}”, but the actual website is {reg}, not {officials[0]}.")
            elif exact:
                flag(f"brand-{brand}", "high", f"Pretends to be {brand.upper() if len(brand) <= 4 else brand.title()}",
                     f"The address mentions “{brand}”, but the real website is {reg}, not the official {officials[0]}.")
            elif lookalike:
                flag(f"lookalike-{brand}", "high", f"Misspelled copy of {brand.title()}",
                     f"The address uses numbers or symbols to imitate “{brand}”. The real website is {reg}.")

        if "gov" in tokens and not (reg.endswith(".gov.in") or reg.endswith(".gov.uk") or tld == "gov" or ".gov." in reg):
            flag("fake-gov", "high", "Pretends to be the government",
                 f"The address includes “gov”, but {reg} is not an official government website.")

        if reg in SHORTENERS:
            flag("shortener", "medium", "Shortened link",
                 "This is a shortened link. It hides the real website you will be sent to.")
        if any(host == h or host.endswith("." + h) for h in FREE_HOSTS):
            flag("free-host", "medium", "Free website service",
                 f"This page is hosted on {reg}, where anyone can make a website for free. Real banks don't use these.")
        if tld in RISKY_TLDS:
            flag("tld", "medium", f"Unusual ending “.{tld}”",
                 f"Website addresses ending in “.{tld}” are cheap and often used for scams. Real banks rarely use them.")
        sub_count = len(host.split(".")) - len(reg.split("."))
        if sub_count >= 3:
            flag("subdomains", "medium", "Very long, confusing address",
                 "The address has many parts before the real name. Scammers do this to make it look official.")
        if reg.count("-") >= 2 and "xn--" not in reg:
            flag("hyphens", "medium", "Many dashes in the name",
                 f"“{reg}” has many dashes. Fake websites often join words like this (e.g. bank-secure-login).")
        words_in_domain = [w for w in SUSPICIOUS_WORDS if any(w == t or (len(w) > 4 and w in t) for t in reg_tokens + tokens[:-1])]
        if words_in_domain and not known_official:
            flag("domain-words", "medium", "Pressure words in the name",
                 f"The website name contains words like “{', '.join(words_in_domain[:3])}”, often used to trick people into logging in or paying.")

    if scheme == "http":
        flag("http", "low", "Not a secure connection",
             "The link starts with “http” not “https”. Information you type could be seen by others. (Note: https alone does not mean a site is safe.)")
    if port and port not in (80, 443):
        flag("port", "medium", "Unusual technical address",
             f"The link uses a special port number (:{port}). Normal websites almost never need this.")

    path_q = unquote(f"{parts.path}?{parts.query}").lower()
    if re.search(r"\.(apk|exe|scr|bat|msi|dmg)(\b|$)", path_q):
        flag("download", "high", "Downloads an app or program",
             "This link downloads a program or app file. Installing apps from links can give scammers control of your phone.")
    if re.search(r"(https?:|www\.)", path_q):
        flag("redirect", "medium", "Sends you somewhere else",
             "This link contains another web address inside it, so it may redirect you to a different website.")
    path_words = [w for w in SUSPICIOUS_WORDS if re.search(rf"\b{w}\b", path_q)]
    if path_words and not any(f["id"] == "domain-words" for f in flags):
        flag("path-words", "low", "Asks you to log in or verify",
             f"The page address includes words like “{', '.join(path_words[:3])}”. Be careful about typing any details there.")
    if len(url) > 120:
        flag("long", "low", "Very long link", "Very long links can hide where they really go.")

    return _result(raw, url, host, reg, flags)


def _is_ip(host: str) -> bool:
    try:
        ipaddress.ip_address(host.strip("[]"))
        return True
    except ValueError:
        return bool(re.fullmatch(r"\d+", host))  # decimal-encoded IPs like http://3232235777


def _result(raw: str, url: str, host: str, reg: str, flags: List[Dict[str, str]]) -> Dict:
    order = {"high": 0, "medium": 1, "low": 2}
    flags.sort(key=lambda f: order[f["severity"]])
    score = min(100, sum(SEVERITY_POINTS[f["severity"]] for f in flags))
    high = sum(f["severity"] == "high" for f in flags)
    if any(f["id"] == "shortener" for f in flags):
        score = max(score, 30)
    if high >= 2:
        score = max(score, 80)
    elif high == 1:
        score = max(score, 55)
    return {
        "input": raw.strip()[:MAX_URL_CHARS],
        "url": url[:MAX_URL_CHARS],
        "host": host,
        "registered_domain": reg,
        "flags": flags,
        "risk_score": score,
        "risk_level": _level(score),
    }


def find_urls(text: str, limit: int = 5) -> List[str]:
    found: List[str] = []
    for m in URL_IN_TEXT.finditer(text):
        u = m.group(1).rstrip(".,;:!?)")
        if u.lower() not in (x.lower() for x in found):
            found.append(u)
        if len(found) >= limit:
            break
    return found

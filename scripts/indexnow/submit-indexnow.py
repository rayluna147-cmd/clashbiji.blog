#!/usr/bin/env python3
"""
Optional IndexNow URL submission utility for clashbiji.blog.
Reads INDEXNOW_KEY from environment variable — never hardcode keys in Git.
"""
import json
import os
import sys
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

HOST = "clashbiji.blog"
SITEMAP_URL = f"https://{HOST}/sitemap-0.xml"
ENDPOINT = "https://api.indexnow.org/indexnow"


def fetch_sitemap_urls(sitemap_url: str) -> list[str]:
    req = urllib.request.Request(sitemap_url, headers={"User-Agent": "ClashBiji-IndexNow/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        xml_data = resp.read()
    root = ET.fromstring(xml_data)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls = [loc.text.strip() for loc in root.findall(".//sm:loc", ns) if loc.text]
    return [u for u in urls if u.startswith(f"https://{HOST}/")]


def main() -> int:
    key = os.environ.get("INDEXNOW_KEY", "").strip()
    if not key:
        print("[ERROR] Missing INDEXNOW_KEY environment variable.", file=sys.stderr)
        print("Usage: set INDEXNOW_KEY=<your_key> && python scripts/indexnow/submit-indexnow.py", file=sys.stderr)
        return 1

    urls = sys.argv[1:] if len(sys.argv) > 1 else fetch_sitemap_urls(SITEMAP_URL)
    if not urls:
        print("[WARN] No URLs found to submit.")
        return 0

    payload = {
        "host": HOST,
        "key": key,
        "keyLocation": f"https://{HOST}/{key}.txt",
        "urlList": urls[:10000],
    }

    req = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            print(f"[OK] IndexNow API accepted submission (HTTP {resp.status}) for {len(urls)} URLs.")
            print("Note: API acceptance only notifies participating engines (e.g. Bing); it does not guarantee immediate crawling or indexing.")
            return 0
    except urllib.error.HTTPError as e:
        print(f"[ERROR] IndexNow API returned HTTP {e.code}: {e.read().decode('utf-8', errors='ignore')}", file=sys.stderr)
        return 2
    except Exception as e:
        print(f"[ERROR] Request failed: {e}", file=sys.stderr)
        return 3


if __name__ == "__main__":
    raise SystemExit(main())

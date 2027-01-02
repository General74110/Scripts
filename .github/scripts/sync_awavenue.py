#!/usr/bin/env python3
"""Mirror AWAvenue Loon modules from TG-Twilight/AWAvenue-Ads-Rule.

Downloads the four Loon variants, validates each body (plugin header,
[Rule] section, sane rule count, not an HTML error page), and writes
only files that changed. On any download/validation failure the
previous mirrored copy is kept and the run fails loudly.
"""
import re
import sys
import time
import urllib.request
from pathlib import Path

UPSTREAM = "https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/"
VARIANTS = [
    "AWAvenue-Ads-Rule-Loon.module",
    "AWAvenue-Ads-Rule-Loon-Only.Ads.module",
    "AWAvenue-Ads-Rule-Loon-No.Privacy.module",
    "AWAvenue-Ads-Rule-Loon-No.Unwelcome.module",
]
DEST = Path(__file__).resolve().parents[2] / "Loon" / "Plugins" / "awavenue"
RULE_RE = re.compile(r"^(DOMAIN|DOMAIN-SUFFIX|DOMAIN-KEYWORD|IP-CIDR),", re.M)


def fetch(url: str) -> str:
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "sync-awavenue"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read().decode("utf-8")
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"download failed: {url}: {last}")


def validate(name: str, text: str) -> int:
    if text.lstrip().lower().startswith(("<!doctype", "<html")):
        raise ValueError(f"{name}: got HTML page, not a module")
    if not text.startswith("#!name") or "[Rule]" not in text:
        raise ValueError(f"{name}: missing plugin header or [Rule] section")
    count = len(RULE_RE.findall(text))
    if count < 300:
        raise ValueError(f"{name}: only {count} rules, refusing to mirror")
    return count


def main() -> int:
    DEST.mkdir(parents=True, exist_ok=True)
    changed = []
    for name in VARIANTS:
        text = fetch(UPSTREAM + name)
        count = validate(name, text)
        target = DEST / name
        old = target.read_text(encoding="utf-8") if target.exists() else None
        if old is not None:
            old_count = len(RULE_RE.findall(old))
            if count < old_count * 0.5:
                raise ValueError(
                    f"{name}: rule count dropped {old_count} -> {count}, keeping old copy"
                )
        if old != text:
            target.write_text(text, encoding="utf-8")
            changed.append(name)
        print(f"{name}: {count} rules, {'updated' if name in changed else 'unchanged'}")
    print("changed:", ", ".join(changed) if changed else "none")
    return 0


if __name__ == "__main__":
    sys.exit(main())

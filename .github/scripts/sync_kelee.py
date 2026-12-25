#!/usr/bin/env python3
"""Sync kelee Loon plugins mirrored in this repo from https://hub.kelee.one/.

Reads the plugin list from .github/kelee-plugins.txt and mirrors each plugin
to Loon/Plugins/kelee/. Only plugins that use script rewrites get mirrored
scripts: referenced files under hub.kelee.one/plugins/(js|jq)/ are stored in
Loon/Scripts/kelee/ keeping the upstream sub-path, and the plugin's script
URLs are rewritten to this repo's raw URLs. Plain rewrites and inline jq
live inside the plugin file itself and need no script folder. Icons and
homepage links stay pointing upstream.

Upstream script hosting has been returning the plugin-center HTML page
instead of script content (observed 2026-12-25). A script download that
looks like HTML is skipped with a warning and the plugin keeps its upstream
script URL, so a later run mirrors it automatically once upstream recovers.

Files are only written when their content changed, so a run with no
upstream update produces no git diff. A failed plugin download aborts the
run without touching existing files.
"""
import re
import sys
import urllib.request
from pathlib import Path

UPSTREAM = "https://hub.kelee.one/plugins/"
RAW_BASE = "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/kelee/"
ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / ".github" / "kelee-plugins.txt"
PLUGIN_DIR = ROOT / "Loon" / "Plugins" / "kelee"
SCRIPT_DIR = ROOT / "Loon" / "Scripts" / "kelee"
SCRIPT_URL_RE = re.compile(r"https://hub\.kelee\.one/plugins/((?:js|jq)/[^ ,\")]+)")


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "kelee-sync"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        if resp.status != 200:
            raise RuntimeError(f"{url} -> HTTP {resp.status}")
        return resp.read()


def looks_like_html(data: bytes) -> bool:
    return data.lstrip()[:15].lower().startswith((b"<!doctype html", b"<html"))


def write_if_changed(path: Path, data: bytes) -> bool:
    if path.exists() and path.read_bytes() == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return True


def main() -> int:
    names = [ln.strip() for ln in MANIFEST.read_text().splitlines()
             if ln.strip() and not ln.startswith("#")]
    if not names:
        print("manifest is empty", file=sys.stderr)
        return 1

    # Download plugins first; abort before writing on any failure.
    raw_plugins = {name: fetch(UPSTREAM + name) for name in names}

    # Only script-rewrite references get mirrored scripts.
    wanted = sorted({sub for raw in raw_plugins.values()
                     for sub in SCRIPT_URL_RE.findall(raw.decode("utf-8"))})
    scripts: dict[str, bytes] = {}
    for sub in wanted:
        try:
            data = fetch(UPSTREAM + sub)
        except Exception as exc:  # keep upstream URL, retry next run
            print(f"warning: script download failed, keeping upstream URL: {sub} ({exc})")
            continue
        if looks_like_html(data):
            print(f"warning: upstream returned HTML instead of script, keeping upstream URL: {sub}")
            continue
        scripts[sub] = data

    plugins: dict[str, bytes] = {}
    for name, raw in raw_plugins.items():
        text = raw.decode("utf-8")
        for sub in scripts:
            text = text.replace(UPSTREAM + sub, RAW_BASE + sub)
        plugins[name] = text.encode("utf-8")

    changed = []
    for name, data in plugins.items():
        if write_if_changed(PLUGIN_DIR / name, data):
            changed.append(f"Loon/Plugins/kelee/{name}")
    for sub, data in scripts.items():
        if write_if_changed(SCRIPT_DIR / sub, data):
            changed.append(f"Loon/Scripts/kelee/{sub}")

    # Drop mirrored scripts upstream no longer references (README stays).
    if SCRIPT_DIR.exists():
        keep = {SCRIPT_DIR / s for s in scripts} | {SCRIPT_DIR / "README.md"}
        for path in sorted(SCRIPT_DIR.rglob("*")):
            if path.is_file() and path not in keep and scripts:
                path.unlink()
                changed.append(f"removed {path.relative_to(ROOT)}")

    if changed:
        print("changed:")
        for c in changed:
            print(" ", c)
    else:
        print("no upstream changes")
    return 0


if __name__ == "__main__":
    sys.exit(main())

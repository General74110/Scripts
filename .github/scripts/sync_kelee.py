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
instead of script content (observed 2026-12-25), so script downloads fall
back to public mirrors of the kelee resource tree (fkingikelee/fkikelee,
then axtyet/Luminous). A script that cannot be fetched as real content from
any source is skipped with a warning and the plugin keeps its upstream URL.

Files are only written when their content changed, so a run with no
upstream update produces no git diff. A failed plugin download aborts the
run without touching existing files.
"""
import json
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
SCRIPT_URL_RE = re.compile(r"https://hub\.kelee\.one/(?:plugins/)?((?:js|jq)/[^ ,\")]+)")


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


def update_readme(plugins: dict[str, bytes]) -> bool:
    """Regenerate the kelee plugin table in the root README."""
    readme = ROOT / "README.md"
    text = readme.read_text()
    rows = ["| 插件 | 说明 | 作者 | 安装 |", "|------|------|------|------|"]
    priority = {"BlockAdvertisers.lpx": 0, "Block_HTTPDNS.lpx": 1}
    for name in sorted(plugins, key=lambda n: (priority.get(n, 2), n)):
        head = plugins[name].decode("utf-8", "replace")
        def field(key):
            m = re.search(rf"^#!{key}=(.*?)(?=^#![A-Za-z_]+=|\Z)", head, re.M | re.S)
            return m.group(1).strip() if m else ""
        pname = field("name") or name
        desc = re.sub(r"\s+", " ", field("desc").replace("\\n", " ")).replace("|", "\\|")
        def fmt_author(a):
            m = re.match(r"^(.*?)\[(https?://[^\]]+)\]$", a.strip())
            if m and not re.match(r"https?://(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)", m.group(2)):
                return f"[{m.group(1).strip()}]({m.group(2)})"
            name = m.group(1).strip() if m else a.strip()
            if name.startswith("可莉"):
                return f"[{name}](https://t.me/ibilibili)"
            return name
        authors = "<br>".join(fmt_author(a) for a in re.split(r",\s*(?![^\[]*\])", field("author")) if a.strip())
        raw = f"https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/{name}"
        install = f"[一键安装](https://www.nsloon.com/openloon/import?plugin={raw})"
        rows.append(f"| [{pname}](Loon/Plugins/kelee/{name}) | {desc} | {authors} | {install} |")
    OWN_ROWS = ['| [网络环境切换](Loon/Plugins/Network.plugin) | 网络环境自动切换：按公网 IP 地区切换运行模式，参数可调 | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/Network.plugin) |', '| [获取Cookies](Loon/Plugins/GetCookies.plugin) | 酷我音乐 / QQ阅读 / 万达智慧商业获取 Cookie，每个 App 独立开关 | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/GetCookies.plugin) |', '| [Reloc 网络定位](Loon/Plugins/Reloc.plugin) | Apple / 高德网络定位域名分流到 Reloc 服务端改写坐标，免证书免 MITM（需自备服务端，安装时策略选「网络定位」，主配置需先加节点/代理链/策略组，见插件内注释） | [Reukix](https://github.com/Reukix/Reloc2) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/Reloc.plugin) |', '| [WiFi Calling](Loon/Plugins/WiFiCalling.plugin) | 英国号码（EE/CTExcel）WiFi Calling：ePDG 域名真实 IP 并走所选英国出口（节点需支持 UDP 并开 udp=true，安装时策略选英国节点，见插件内注释） | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/WiFiCalling.plugin) |', '| [今日油价](Loon/Plugins/OilPrice.plugin) | 每天定时查询油价并发送通知，地区、执行时间均可在插件设置中调整（原 Toperlock 脚本，地区参数适配） | [Toperlock](https://github.com/Toperlock/Quantumult) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/OilPrice.plugin) |', '| [MitmHub X 去广告](Loon/MitmHub/MitmHubX.plugin) | X/Twitter 分流到自备 mitmhub 服务端免 CA 去广告（需自备服务端，安装时策略选 MITMHUB 代理链，见 [Loon/MitmHub](Loon/MitmHub/README.md)） | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/MitmHub/MitmHubX.plugin) |']
    LAST_ROWS = ['| [秋风广告规则](Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon.module) | AWAvenue 秋风广告规则 Loon 版镜像：域名/IP 层拦截广告 SDK，每 7 天同步上游。四种方案同目录：完整防护（广告+隐私+不受欢迎全拦）、Only.Ads 纯广告、No.Privacy 不拦隐私统计、No.Unwelcome 不拦推送/强制更新 | [TG-Twilight](https://github.com/TG-Twilight/AWAvenue-Ads-Rule) | [完整防护](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon.module)<br>[纯广告](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon-Only.Ads.module)<br>[No.Privacy](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon-No.Privacy.module)<br>[No.Unwelcome](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon-No.Unwelcome.module) |']
    rows = rows[:4] + OWN_ROWS + rows[4:] + LAST_ROWS
    block = "<!-- KELEE-PLUGINS:START -->\n" + "\n".join(rows) + "\n<!-- KELEE-PLUGINS:END -->"
    new = re.sub(r"<!-- KELEE-PLUGINS:START -->.*?<!-- KELEE-PLUGINS:END -->", lambda m: block, text, flags=re.S)
    if new == text:
        return False
    readme.write_text(new)
    return True


def resolve_manifest(entries: list[str]) -> list[str]:
    """Manifest lines may be plugin names (e.g. 高德地图去广告) or filenames."""
    if all(e.endswith((".lpx", ".plugin")) for e in entries):
        return entries
    data = json.loads(fetch("https://hub.kelee.one/list.json"))
    by_name: dict[str, str] = {}
    for item in data.get("lists", []):
        filename = item.get("url", "").rsplit("/", 1)[-1]
        if filename:
            by_name[item.get("name", "")] = filename
    names = []
    for e in entries:
        if e.endswith((".lpx", ".plugin")):
            names.append(e)
        elif e in by_name:
            names.append(by_name[e])
        else:
            close = [n for n in by_name if e in n or n in e][:5]
            raise RuntimeError(f"manifest 里找不到插件「{e}」" + (f"，相近的有: {', '.join(close)}" if close else ""))
    return names


def main() -> int:
    names = [ln.strip() for ln in MANIFEST.read_text().splitlines()
             if ln.strip() and not ln.startswith("#")]
    if not names:
        print("manifest is empty", file=sys.stderr)
        return 1
    names = resolve_manifest(names)

    # Download plugins first; abort before writing on any failure.
    raw_plugins = {name: fetch(UPSTREAM + name) for name in names}
    print(f"fetched {len(raw_plugins)} plugins from {UPSTREAM}")

    # Only script-rewrite references get mirrored scripts.
    wanted = sorted({sub for raw in raw_plugins.values()
                     for sub in SCRIPT_URL_RE.findall(raw.decode("utf-8"))})
    scripts: dict[str, bytes] = {}
    for sub in wanted:
        kind, rest = sub.split("/", 1)
        tree = "JavaScript" if kind == "js" else "JQLang"
        candidates = [
            "https://hub.kelee.one/" + sub,
            UPSTREAM + sub,
            f"https://raw.githubusercontent.com/fkingikelee/fkikelee/main/Resource/kelee/{tree}/{rest}",
            f"https://raw.githubusercontent.com/axtyet/Luminous/main/upstream/Kelee/Resource/kelee/{tree}/{rest}",
            f"https://raw.githubusercontent.com/axtyet/Luminous/main/upstream/KeLee/Resource/Script/{rest}",
        ]
        for url in candidates:
            data = None
            for _ in range(3):
                try:
                    data = fetch(url)
                    break
                except Exception:
                    continue
            if data is None:
                continue
            if looks_like_html(data):
                continue
            scripts[sub] = data
            print(f"script {sub} <- {url.split('/')[2]}")
            break
        else:
            print(f"warning: no real script content from any source, keeping upstream URL: {sub}")

    plugins: dict[str, bytes] = {}
    for name, raw in raw_plugins.items():
        text = raw.decode("utf-8")
        text = SCRIPT_URL_RE.sub(
            lambda m: RAW_BASE + m.group(1) if m.group(1) in scripts else m.group(0),
            text,
        )
        plugins[name] = text.encode("utf-8")

    changed = []
    for name, data in plugins.items():
        if write_if_changed(PLUGIN_DIR / name, data):
            changed.append(f"Loon/Plugins/kelee/{name}")
    for sub, data in scripts.items():
        if write_if_changed(SCRIPT_DIR / sub, data):
            changed.append(f"Loon/Scripts/kelee/{sub}")

    # Drop mirrored plugins removed from the manifest.
    if PLUGIN_DIR.exists():
        for path in sorted(PLUGIN_DIR.glob("*.lpx")):
            if path.name not in plugins:
                path.unlink()
                changed.append(f"removed {path.relative_to(ROOT)}")

    # Drop mirrored scripts upstream no longer references (README stays).
    if SCRIPT_DIR.exists():
        keep = {SCRIPT_DIR / s for s in scripts} | {SCRIPT_DIR / "README.md"}
        for path in sorted(SCRIPT_DIR.rglob("*")):
            if path.is_file() and path not in keep and scripts:
                path.unlink()
                changed.append(f"removed {path.relative_to(ROOT)}")

    if update_readme(plugins):
        changed.append("README.md")

    if changed:
        print("changed:")
        for c in changed:
            print(" ", c)
    else:
        print("no upstream changes")
    return 0


if __name__ == "__main__":
    sys.exit(main())

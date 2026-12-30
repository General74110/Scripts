#!/usr/bin/env python3
"""Sync Loon/Rules categories from living upstreams.

Original rule sets: blackmatrix7/ios_rule_script (archived 2026-10-28).
This script regenerates the five platform variants already present in the
tree (AdGuard / Loon / Open Clash / QuantumultX / Surge) from the upstream
sources listed in .github/rules-sources.json, and rewrites README links to
this repository (General74110/Scripts).

Modes per category (manifest "mode"):
  replace  domains come from upstream only; non-domain legacy rules
           (IP-CIDR, USER-AGENT, PROCESS-NAME, GEOIP, IP-ASN, keywords...)
           are preserved from the existing files.
  union    legacy rules union upstream (upstream is a broader parent list,
           or a supplement); coverage only grows.
  static   no living upstream found; rule files are kept as-is except the
           REPO header line, README links are still rewritten.

Safety: a category whose upstream fetch fails, or whose upstream domain
count is <30% of the legacy domain count in replace mode, is kept on the
legacy set (union fallback / skip) and reported. Nothing is ever deleted.
Files are only rewritten when rule content actually changes (the UPDATED
header line is ignored for change detection), so daily runs with no
upstream change produce no commit.
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

REPO = "General74110/Scripts"
BRANCH = "master"
BASE = "Loon/Rules"
PLATFORMS = ["AdGuard", "Loon", "Open Clash", "QuantumultX", "Surge"]
# old platform dir name in blackmatrix7 repo -> dir name here
OLD_PLATFORM = {"Clash": "Open Clash", "Loon": "Loon", "Surge": "Surge",
                "QuantumultX": "QuantumultX", "AdGuard": "AdGuard",
                "Shadowrocket": "Loon"}
BEIJING = timezone(timedelta(hours=8))

_fetch_cache = {}


def fetch(url):
    if url in _fetch_cache:
        return _fetch_cache[url]
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "General74110-Scripts-rules-sync"})
            with urllib.request.urlopen(req, timeout=60) as r:
                text = r.read().decode("utf-8", "replace")
            _fetch_cache[url] = text
            return text
        except urllib.error.HTTPError as e:
            if e.code == 404:
                raise RuntimeError(f"fetch failed {url}: HTTP 404") from e
            last = e
            time.sleep(2 * (attempt + 1))
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"fetch failed {url}: {last}")


class RuleSet:
    """type -> set of values. Types use Surge/Loon spelling."""

    def __init__(self):
        self.rules = {}

    def add(self, typ, value):
        value = value.strip()
        if value:
            self.rules.setdefault(typ, set()).add(value)

    def merge(self, other):
        for typ, vals in other.rules.items():
            self.rules.setdefault(typ, set()).update(vals)

    def subtract(self, other):
        for typ, vals in other.rules.items():
            if typ in self.rules:
                self.rules[typ] -= vals

    def get(self, typ):
        return self.rules.get(typ, set())

    def domain_count(self):
        return len(self.get("DOMAIN")) + len(self.get("DOMAIN-SUFFIX"))

    def total(self):
        return sum(len(v) for v in self.rules.values())

    def counts(self):
        return {k: len(v) for k, v in sorted(self.rules.items()) if v}


# ---------------------------------------------------------------- upstream

V2FLY_RAW = "https://raw.githubusercontent.com/v2fly/domain-list-community/master/data/"
_v2fly_data = None


def v2fly_data():
    """Download the whole v2fly data/ directory as one tarball (cached).

    Resolving include: chains file-by-file would be thousands of requests;
    one codeload tarball is a few MB. Falls back to per-file raw fetch.
    """
    global _v2fly_data
    if _v2fly_data is not None:
        return _v2fly_data
    _v2fly_data = {}
    try:
        import io
        import tarfile
        url = ("https://codeload.github.com/v2fly/domain-list-community/"
               "tar.gz/refs/heads/master")
        req = urllib.request.Request(
            url, headers={"User-Agent": "General74110-Scripts-rules-sync"})
        with urllib.request.urlopen(req, timeout=120) as r:
            blob = r.read()
        with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as tar:
            for member in tar.getmembers():
                parts = member.name.split("/")
                if len(parts) == 3 and parts[1] == "data" and member.isfile():
                    f = tar.extractfile(member)
                    if f:
                        _v2fly_data[parts[2]] = f.read().decode(
                            "utf-8", "replace")
        print(f"v2fly tarball: {len(_v2fly_data)} data files")
    except Exception as e:  # noqa: BLE001
        print(f"v2fly tarball failed ({e}), falling back to raw fetch",
              file=sys.stderr)
        _v2fly_data = {}
    return _v2fly_data


def fetch_v2fly(name, seen=None):
    """Resolve a v2fly/domain-list-community data file (recursive include:)."""
    if seen is None:
        seen = set()
    rs = RuleSet()
    if name in seen:
        return rs
    seen.add(name)
    data = v2fly_data()
    text = data.get(name)
    if text is None:
        if data:
            raise RuntimeError(f"v2fly data/{name} not in upstream tarball")
        text = fetch(V2FLY_RAW + name)
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        # strip attributes (@ads) and affiliations (&list)
        parts = line.split()
        token = parts[0]
        if token.startswith("include:"):
            rs.merge(fetch_v2fly(token[len("include:"):], seen))
        elif token.startswith("full:"):
            rs.add("DOMAIN", token[len("full:"):])
        elif token.startswith("domain:"):
            rs.add("DOMAIN-SUFFIX", token[len("domain:"):])
        elif token.startswith("keyword:"):
            rs.add("DOMAIN-KEYWORD", token[len("keyword:"):])
        elif token.startswith("regexp:"):
            rs.add("DOMAIN-REGEX", token[len("regexp:"):])
        else:
            rs.add("DOMAIN-SUFFIX", token)
    return rs


def parse_classical(text):
    rs = RuleSet()
    for line in text.splitlines():
        line = line.strip().lstrip("- ").strip()
        if not line or line.startswith("#") or line.startswith("!") \
                or line.startswith("//") or line == "payload:":
            continue
        # strip trailing comments used by some lists
        line = re.split(r"\s+//\s+", line)[0].strip()
        m = re.match(r"^([A-Z][A-Z0-9-]*),(.+)$", line)
        if not m:
            continue
        typ, rest = m.group(1), m.group(2)
        value = rest.split(",")[0].strip().strip("'\"")
        rs.add(typ, value)
    return rs


def parse_plain_domains(text):
    rs = RuleSet()
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("!"):
            continue
        line = line.split()[0].strip().lstrip(".").removeprefix("+.")
        if re.match(r"^[A-Za-z0-9_*.-]+$", line) and "." in line:
            rs.add("DOMAIN-SUFFIX", line)
    return rs


def parse_cidr(text):
    rs = RuleSet()
    for line in text.splitlines():
        line = line.strip().split()[0] if line.strip() else ""
        if re.match(r"^\d+\.\d+\.\d+\.\d+/\d+$", line):
            rs.add("IP-CIDR", line)
        elif ":" in line and "/" in line:
            rs.add("IP-CIDR6", line)
    return rs


def parse_abp(text):
    """Adblock DNS syntax: ||domain^  (exceptions @@ are dropped)."""
    rs = RuleSet()
    for line in text.splitlines():
        line = line.strip()
        m = re.match(r"^\|\|([A-Za-z0-9_*.-]+)\^", line)
        if m and "*" not in m.group(1):
            rs.add("DOMAIN-SUFFIX", m.group(1))
    return rs


def parse_dnsmasq(text):
    rs = RuleSet()
    for line in text.splitlines():
        m = re.match(r"^server=/([^/]+)/", line.strip())
        if m:
            rs.add("DOMAIN-SUFFIX", m.group(1))
        m = re.match(r"^bogus-nxdomain=(\S+)", line.strip())
        if m:
            rs.add("IP-CIDR", m.group(1) + "/32")
    return rs


def parse_payload(text):
    """Clash payload yaml/text with +.domain entries (Loyalsoldier style)."""
    rs = RuleSet()
    for line in text.splitlines():
        line = line.strip().lstrip("- ").strip().strip("'\"")
        if not line or line.startswith("#") or line == "payload:":
            continue
        if "," in line:  # classical entry inside payload
            rs.merge(parse_classical(line))
        elif re.match(r"^\d+\.\d+\.\d+\.\d+/\d+$", line) or (":" in line and "/" in line):
            rs.merge(parse_cidr(line))
        else:
            rs.add("DOMAIN-SUFFIX", line.removeprefix("+.").lstrip("."))
    return rs


def parse_tracker_urls(text):
    rs = RuleSet()
    for line in text.splitlines():
        m = re.search(r"://([^/:]+)", line.strip())
        if m:
            host = m.group(1)
            if re.match(r"^\d+\.\d+\.\d+\.\d+$", host):
                rs.add("IP-CIDR", host + "/32")
            else:
                rs.add("DOMAIN", host)
    return rs


SOURCE_PARSERS = {
    "classical": parse_classical,
    "domains": parse_plain_domains,
    "cidr": parse_cidr,
    "abp": parse_abp,
    "dnsmasq": parse_dnsmasq,
    "payload": parse_payload,
    "trackers": parse_tracker_urls,
}


def fetch_source(src):
    """src: {"type": "v2fly", "name": "apple"} or
            {"type": "url", "format": "classical", "url": "https://..."}"""
    if src["type"] == "v2fly":
        return fetch_v2fly(src["name"])
    if src["type"] == "url":
        return SOURCE_PARSERS[src["format"]](fetch(src["url"]))
    raise ValueError(f"unknown source type {src}")


def source_label(src):
    if src["type"] == "v2fly":
        return f"v2fly/domain-list-community data/{src['name']}"
    return src["url"]


# ------------------------------------------------------------------- legacy

def read_text(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            return f.read()
    except FileNotFoundError:
        return None


def parse_legacy_file(text, platform, category):
    """Extract a RuleSet from an existing platform file."""
    rs = RuleSet()
    if text is None:
        return rs
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("!") \
                or line == "payload:":
            continue
        line = line.lstrip("- ").strip()
        if platform == "AdGuard":
            m = re.match(r"^\|\|([A-Za-z0-9_*.-]+)\^", line)
            if m:
                rs.add("DOMAIN-SUFFIX", m.group(1))
            continue
        if line.startswith(".") and "," not in line:
            rs.add("DOMAIN-SUFFIX", line[1:])
            continue
        if line.startswith("+.") and "," not in line:
            rs.add("DOMAIN-SUFFIX", line[2:])
            continue
        m = re.match(r"^([A-Z][A-Z0-9-]*),(.+)$", line)
        if not m:
            continue
        typ, rest = m.group(1), m.group(2)
        value = rest.split(",")[0].strip()
        # QuantumultX spelling -> canonical
        typ = {"HOST": "DOMAIN", "HOST-SUFFIX": "DOMAIN-SUFFIX",
               "HOST-KEYWORD": "DOMAIN-KEYWORD",
               "HOST-WILDCARD": "DOMAIN-WILDCARD",
               "IP6-CIDR": "IP-CIDR6"}.get(typ, typ)
        rs.add(typ, value)
    return rs


def legacy_ruleset(root, category):
    """Fullest legacy set available: Surge _All, else Open Clash classical,
    else Loon list+domain, else QX, else AdGuard."""
    candidates = [
        ("Surge", f"{category}_All.list"),
        ("Open Clash", f"{category}_Classical.yaml"),
        ("Open Clash", f"{category}.list"),
        ("QuantumultX", f"{category}.list"),
    ]
    for platform, fname in candidates:
        text = read_text(os.path.join(root, BASE, platform, category, fname))
        if text:
            rs = parse_legacy_file(text, platform, category)
            # USER-AGENT only exists in Surge/Loon/QX variants; merge it in
            for p2, f2 in [("Loon", f"{category}.list"),
                           ("Surge", f"{category}.list")]:
                t2 = read_text(os.path.join(root, BASE, p2, category, f2))
                if t2:
                    extra = parse_legacy_file(t2, p2, category)
                    for typ in ("USER-AGENT", "PROCESS-NAME"):
                        for v in extra.get(typ):
                            rs.add(typ, v)
            return rs
    rs = RuleSet()
    for platform, fname in [("Loon", f"{category}.list"),
                            ("Loon", f"{category}_Domain.list"),
                            ("AdGuard", f"{category}.txt")]:
        text = read_text(os.path.join(root, BASE, platform, category, fname))
        if text:
            rs.merge(parse_legacy_file(text, platform, category))
    return rs


# ------------------------------------------------------------------ writers

ORDER = ["DOMAIN", "DOMAIN-SUFFIX", "DOMAIN-KEYWORD", "DOMAIN-WILDCARD",
         "DOMAIN-REGEX", "USER-AGENT", "PROCESS-NAME", "IP-CIDR",
         "IP-CIDR6", "GEOIP", "IP-ASN", "DST-PORT", "SRC-PORT"]


def sorted_types(rs, allowed=None):
    types = [t for t in ORDER if rs.get(t) and (allowed is None or t in allowed)]
    types += [t for t in sorted(rs.rules)
              if t not in ORDER and rs.get(t) and (allowed is None or t in allowed)]
    return types


def header(category, rs, upstream_labels, platform=""):
    now = datetime.now(BEIJING).strftime("%Y-%m-%d %H:%M:%S")
    if platform == "AdGuard":
        lines = [f"! Title: {category}",
                 "! Author: blackmatrix7 (original), maintained by General74110",
                 f"! Homepage: https://github.com/{REPO}",
                 f"! Updated: {now}",
                 f"! Total: {rs.domain_count()}"]
        for label in upstream_labels:
            lines.append(f"! Upstream: {label}")
        return "\n".join(lines) + "\n\n"
    lines = [f"# NAME: {category}",
             "# AUTHOR: blackmatrix7 (original), maintained by General74110",
             f"# REPO: https://github.com/{REPO}"]
    for label in upstream_labels:
        lines.append(f"# UPSTREAM: {label}")
    lines.append(f"# UPDATED: {now}")
    for typ in sorted_types(rs):
        lines.append(f"# {typ}: {len(rs.get(typ))}")
    lines.append(f"# TOTAL: {rs.total()}")
    return "\n".join(lines) + "\n"


def classical_lines(rs, include_domain=True, no_resolve=False,
                    exclude_types=()):
    out = []
    for typ in sorted_types(rs):
        if typ in exclude_types:
            continue
        if not include_domain and typ in ("DOMAIN", "DOMAIN-SUFFIX"):
            continue
        for v in sorted(rs.get(typ)):
            suffix = ",no-resolve" if no_resolve and typ in (
                "IP-CIDR", "IP-CIDR6", "GEOIP", "IP-ASN") else ""
            out.append(f"{typ},{v}{suffix}")
    return out


def domain_lines(rs, prefix):
    """Domain-set lines: prefix '.' or '+.' for suffixes, bare for full."""
    out = []
    for v in sorted(rs.get("DOMAIN")):
        out.append(v)
    for v in sorted(rs.get("DOMAIN-SUFFIX")):
        out.append(prefix + v)
    return sorted(out)


def write_if_changed(path, content):
    """Write only when content differs ignoring UPDATED/Updated lines."""
    def norm(s):
        return re.sub(r"(?m)^[#\s!-]*(UPDATED|Updated):.*$", "", s or "")
    old = read_text(path)
    if old is not None and norm(old) == norm(content):
        return False
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    return True


def render_variant(platform, fname, category, rs, labels):
    """Return file content for an existing variant filename, or None."""
    stem = fname.rsplit(".", 1)[0]
    # Mihomo classical providers do not support USER-AGENT.
    # Loon does not support DOMAIN-REGEX.
    oc_exclude = ("USER-AGENT",)
    if platform in ("Loon", "QuantumultX", "AdGuard"):
        orig, rs = rs, RuleSet()
        for typ, vals in orig.rules.items():
            if typ != "DOMAIN-REGEX":
                for v in vals:
                    rs.add(typ, v)
    if platform == "AdGuard":
        lines = [f"||{v}^" for v in sorted(rs.get("DOMAIN-SUFFIX"))]
        lines += [f"||{v}^" for v in sorted(rs.get("DOMAIN"))]
        return header(category, rs, labels, platform) + "\n".join(sorted(set(lines))) + "\n"
    if platform == "QuantumultX":
        qx = {"DOMAIN": "HOST", "DOMAIN-SUFFIX": "HOST-SUFFIX",
              "DOMAIN-KEYWORD": "HOST-KEYWORD",
              "DOMAIN-WILDCARD": "HOST-WILDCARD", "IP-CIDR": "IP-CIDR",
              "IP-CIDR6": "IP6-CIDR", "USER-AGENT": "USER-AGENT"}
        lines = []
        for typ in sorted_types(rs, allowed=set(qx)):
            for v in sorted(rs.get(typ)):
                lines.append(f"{qx[typ]},{v},{category}")
        return header(category, rs, labels) + "\n".join(lines) + "\n"
    if platform == "Open Clash":
        filtered = RuleSet()
        for typ, vals in rs.rules.items():
            if typ not in oc_exclude:
                for v in vals:
                    filtered.add(typ, v)
        rs = filtered
        if stem.endswith("_Domain"):
            if fname.endswith(".yaml"):
                body = ["payload:"] + [f"  - '{x}'" for x in domain_lines(rs, "+.")]
            else:
                body = domain_lines(rs, ".")
            return header(category, rs, labels) + "\n".join(body) + "\n"
        if stem.endswith("_Domain_For_Clash"):
            return header(category, rs, labels) + "\n".join(domain_lines(rs, "+.")) + "\n"
        no_resolve = stem.endswith("_No_Resolve")
        classical_all = "_Classical" in stem or fname.endswith(".list")
        lines = classical_lines(rs, include_domain=classical_all,
                                no_resolve=no_resolve, exclude_types=oc_exclude)
        if fname.endswith(".yaml"):
            body = ["payload:"] + [f"  - {x}" for x in lines]
        else:
            body = lines
        return header(category, rs, labels) + "\n".join(body) + "\n"
    # Loon / Surge
    if stem.endswith("_Domain"):
        return header(category, rs, labels) + "\n".join(domain_lines(rs, ".")) + "\n"
    if "_All" in stem:
        lines = classical_lines(rs, include_domain=True,
                                no_resolve=stem.endswith("_No_Resolve"))
    elif stem.endswith("_Resolve"):
        # _Resolve: full set incl. domains, IP rules without no-resolve
        lines = classical_lines(rs, include_domain=True, no_resolve=False)
    else:  # main .list: full set incl. domains, IP with no-resolve
        lines = classical_lines(rs, include_domain=True, no_resolve=True)
    return header(category, rs, labels) + "\n".join(lines) + "\n"


# ------------------------------------------------------------------- README

def rewrite_links(text):
    def repl(m):
        prefix, old_platform, rest = m.group(1), m.group(2), m.group(3)
        new_platform = OLD_PLATFORM.get(old_platform, old_platform)
        return f"{prefix}{BASE}/{new_platform.replace(' ', '%20')}/{rest}"
    patterns = [
        # raw / jsdelivr / ghproxy forms: .../blackmatrix7/ios_rule_script/(master|release)/rule/<Platform>/<rest>
        (r"(https://raw\.githubusercontent\.com/)blackmatrix7/ios_rule_script/(?:master|release)/rule/([^/\s]+)/(\S+)",
         lambda m: f"{m.group(1)}{REPO}/{BRANCH}/{BASE}/{OLD_PLATFORM.get(m.group(2), m.group(2)).replace(' ', '%20')}/{m.group(3)}"),
        (r"(https://cdn\.jsdelivr\.net/gh/)blackmatrix7/ios_rule_script@(?:master|release)/rule/([^/\s]+)/(\S+)",
         lambda m: f"{m.group(1)}{REPO}@{BRANCH}/{BASE}/{OLD_PLATFORM.get(m.group(2), m.group(2)).replace(' ', '%20')}/{m.group(3)}"),
        (r"(https://github\.com/)blackmatrix7/ios_rule_script/(?:tree|blob)/(?:master|release)/rule/([^/\s)]+)/(\S+?)(?=[)\s]|$)",
         lambda m: f"{m.group(1)}{REPO}/tree/{BRANCH}/{BASE}/{OLD_PLATFORM.get(m.group(2), m.group(2)).replace(' ', '%20')}/{m.group(3)}"),
        (r"https://github\.com/blackmatrix7/ios_rule_script(?=[)\s]|$)",
         lambda m: f"https://github.com/{REPO}"),
    ]
    for pat, fn in patterns:
        text = re.sub(pat, fn, text)
    return text


UPSTREAM_MARK_START = "<!-- rules-upstream:start -->"
UPSTREAM_MARK_END = "<!-- rules-upstream:end -->"


def upstream_section(category, entry, rs, platform):
    labels = [source_label(s) for s in entry.get("sources", [])]
    lines = [UPSTREAM_MARK_START, "", "## 上游与维护", ""]
    if entry.get("mode") == "static" or not labels:
        lines.append("原作者 blackmatrix7 已停止更新，本类暂未找到仍在维护的"
                     "等价上游，规则冻结在移植时的版本（2026-10-28），"
                     "仅链接改指本仓库。找到上游后在 "
                     "`.github/rules-sources.json` 里补上即可自动同步。")
    else:
        lines.append("原作者 blackmatrix7 已停止更新，本类由 GitHub Action "
                     "每日从以下上游同步生成，链接指向本仓库：")
        lines.append("")
        for label in labels:
            lines.append(f"- `{label}`")
        if entry.get("mode") == "union":
            lines.append("")
            lines.append("同步方式为与移植版取并集（上游为更宽的母类/补充源），"
                         "覆盖面只增不减。")
        if entry.get("note"):
            lines.append("")
            lines.append(entry["note"])
    if rs is not None:
        counts = "，".join(f"{k} {v}" for k, v in rs.counts().items())
        lines.append("")
        lines.append(f"当前规则统计：{counts}，共 {rs.total()} 条。")
    if platform == "Open Clash":
        base_url = (f"https://raw.githubusercontent.com/{REPO}/{BRANCH}/"
                    f"{BASE}/Open%20Clash/{category}")
        lines += ["", "### OpenClash / Mihomo 引用示例", "",
                  "```yaml", "rule-providers:",
                  f"  {category}:",
                  "    type: http",
                  "    behavior: classical",
                  "    format: yaml",
                  f"    url: \"{base_url}/{category}_Classical.yaml\"",
                  f"    path: ./rule_provider/{category}_Classical.yaml",
                  "    interval: 86400",
                  f"  {category}-Domain:",
                  "    type: http",
                  "    behavior: domain",
                  "    format: yaml",
                  f"    url: \"{base_url}/{category}_Domain.yaml\"",
                  f"    path: ./rule_provider/{category}_Domain.yaml",
                  "    interval: 86400",
                  "rules:",
                  f"  - RULE-SET,{category},PROXY",
                  f"  - RULE-SET,{category}-Domain,PROXY",
                  "```", "",
                  "说明：LuCI 界面添加规则集时只能用 yaml 变体；"
                  "`.list`/`.txt` 需在覆写脚本里显式写 `format: text`。"
                  "`_Domain.txt` 的 `.` 前缀只匹配子域名，推荐用 `+.` 的 "
                  "`_Domain.yaml`。Mihomo 不支持 USER-AGENT，本目录已剔除。"]
    lines += ["", UPSTREAM_MARK_END, ""]
    return "\n".join(lines)


def update_readme(path, category, entry, rs, platform):
    text = read_text(path)
    if text is None:
        return False
    new = rewrite_links(text)
    section = upstream_section(category, entry, rs, platform)
    if UPSTREAM_MARK_START in new:
        new = re.sub(re.escape(UPSTREAM_MARK_START) + r".*?" +
                     re.escape(UPSTREAM_MARK_END) + r"\n?",
                     section, new, flags=re.S)
    else:
        new = new.rstrip() + "\n\n" + section
    return write_if_changed(path, new)


# --------------------------------------------------------------------- main

def build_category(root, category, entry, canonical_cache):
    """Return (RuleSet or None for static, status str)."""
    legacy = legacy_ruleset(root, category)
    if entry.get("mode") == "static" or not entry.get("sources"):
        return None, "static"
    upstream = RuleSet()
    for src in entry["sources"]:
        upstream.merge(fetch_source(src))
    for minus_cat in entry.get("minus", []):
        if minus_cat in canonical_cache and canonical_cache[minus_cat]:
            upstream.subtract(canonical_cache[minus_cat])
    mode = entry.get("mode", "replace")
    if mode == "replace" and legacy.domain_count() > 50 and \
            upstream.domain_count() < 0.3 * legacy.domain_count():
        mode = "union"  # safety: upstream much smaller than legacy
        status = "union-fallback"
    else:
        status = mode
    if mode == "union":
        rs = RuleSet()
        rs.merge(legacy)
        rs.merge(upstream)
        return rs, status
    # replace: upstream domains + preserved non-domain legacy rules
    rs = RuleSet()
    rs.merge(upstream)
    for typ, vals in legacy.rules.items():
        if typ not in ("DOMAIN", "DOMAIN-SUFFIX"):
            for v in vals:
                rs.add(typ, v)
    return rs, status


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--only", default="", help="comma-separated categories")
    ap.add_argument("--report", default=".github/rules-sync-report.json")
    args = ap.parse_args()
    root = args.root
    manifest = json.load(open(os.path.join(
        root, ".github", "rules-sources.json"), encoding="utf-8"))
    categories = manifest["categories"]
    only = {c.strip() for c in args.only.split(",") if c.strip()}
    if only:
        categories = {k: v for k, v in categories.items() if k in only}

    canonical_cache = {}
    report = {"updated": [], "union": [], "static": [], "failed": [],
              "files_changed": 0}
    # minus-dependencies first
    ordered = sorted(categories.items(),
                     key=lambda kv: 1 if kv[1].get("minus") else 0)
    for category, entry in ordered:
        try:
            rs, status = build_category(root, category, entry, canonical_cache)
        except Exception as e:  # noqa: BLE001
            report["failed"].append({"category": category, "error": str(e)})
            print(f"FAIL {category}: {e}", file=sys.stderr)
            continue
        canonical_cache[category] = rs
        labels = [source_label(s) for s in entry.get("sources", [])] or \
            ["blackmatrix7/ios_rule_script (frozen 2026-10-28)"]
        changed = 0
        for platform in PLATFORMS:
            cat_dir = os.path.join(root, BASE, platform, category)
            if not os.path.isdir(cat_dir):
                continue
            for fname in sorted(os.listdir(cat_dir)):
                path = os.path.join(cat_dir, fname)
                if os.path.isdir(path):
                    # nested subcategory: frozen, only fix links/headers
                    for dirpath, _dirs, files in os.walk(path):
                        for fn in files:
                            fp = os.path.join(dirpath, fn)
                            text = read_text(fp)
                            if text and "blackmatrix7/ios_rule_script" in text:
                                new = rewrite_links(text).replace(
                                    "https://github.com/blackmatrix7/ios_rule_script",
                                    f"https://github.com/{REPO}")
                                if write_if_changed(fp, new):
                                    changed += 1
                    continue
                if fname == "README.md":
                    if update_readme(path, category, entry, rs, platform):
                        changed += 1
                elif rs is not None:
                    content = render_variant(platform, fname, category, rs, labels)
                    if content is not None and write_if_changed(path, content):
                        changed += 1
                else:
                    # static: only fix REPO/Homepage header lines
                    text = read_text(path)
                    if text and "blackmatrix7/ios_rule_script" in text:
                        new = text.replace(
                            "https://github.com/blackmatrix7/ios_rule_script",
                            f"https://github.com/{REPO}")
                        if write_if_changed(path, new):
                            changed += 1
        report["files_changed"] += changed
        key = "static" if status == "static" else \
            "union" if status.startswith("union") else "updated"
        report[key].append(category)
        print(f"{status:14s} {category} files_changed={changed}")
    # platform index READMEs: link rewrite only
    for platform in PLATFORMS:
        path = os.path.join(root, BASE, platform, "README.md")
        text = read_text(path)
        if text:
            new = rewrite_links(text)
            if write_if_changed(path, new):
                report["files_changed"] += 1
    report_path = os.path.join(root, args.report)
    os.makedirs(os.path.dirname(report_path), exist_ok=True)
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    print(f"done: updated={len(report['updated'])} union={len(report['union'])} "
          f"static={len(report['static'])} failed={len(report['failed'])} "
          f"files_changed={report['files_changed']}")
    return 0  # failures are reported, other categories still sync


if __name__ == "__main__":
    sys.exit(main())

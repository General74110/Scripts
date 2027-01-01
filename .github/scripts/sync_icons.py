#!/usr/bin/env python3
"""Sync Loon/IconSet from upstream icon repositories and rebuild icons-all.json.

Sources are listed in .github/icon-sources.json. Each upstream source is
downloaded as one codeload tarball; only image files are mirrored into
Loon/IconSet/<dir> (add/update/delete to match upstream). A source whose
download fails, or whose image count drops by more than half versus what is
already on disk, is skipped and kept as-is. Local-only sources (General)
are never touched, only included in the index.

After syncing, Loon/IconSet/icons-all.json is regenerated with raw URLs
pointing at this repository, and the source/thanks table in
Loon/IconSet/README.md (between the icon-sources markers) is refreshed.
If nothing changed, no file is rewritten, so a weekly run with no upstream
change produces no commit.
"""
import argparse
import hashlib
import io
import json
import os
import re
import sys
import tarfile
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}
BEIJING = timezone(timedelta(hours=8))
MARK_START = "<!-- icon-sources:start -->"
MARK_END = "<!-- icon-sources:end -->"


def download_tarball(repo, branch):
    url = f"https://codeload.github.com/{repo}/tar.gz/refs/heads/{branch}"
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "General74110-Scripts-icon-sync"})
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            last = e
            print(f"download {repo} attempt {attempt + 1} failed: {e}",
                  file=sys.stderr)
    raise RuntimeError(f"download failed {repo}: {last}")


def upstream_images(repo, branch, path):
    """Return {relative_path: bytes} for image files under path in repo."""
    blob = download_tarball(repo, branch)
    out = {}
    with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as tar:
        for member in tar.getmembers():
            if not member.isfile():
                continue
            parts = member.name.split("/", 1)
            if len(parts) != 2:
                continue
            rel = parts[1]
            if path:
                if not rel.startswith(path + "/"):
                    continue
                rel = rel[len(path) + 1:]
            if os.path.splitext(rel)[1].lower() not in IMAGE_EXTS:
                continue
            f = tar.extractfile(member)
            if f:
                out[rel] = f.read()
    return out


def disk_images(directory):
    out = {}
    if not os.path.isdir(directory):
        return out
    for dirpath, _dirs, files in os.walk(directory):
        for fn in files:
            if os.path.splitext(fn)[1].lower() in IMAGE_EXTS:
                full = os.path.join(dirpath, fn)
                out[os.path.relpath(full, directory)] = full
    return out


def sync_source(root, base, source):
    """Mirror one upstream source. Returns (status, count, changed_files)."""
    target = os.path.join(root, base, source["dir"])
    existing = disk_images(target)
    up = source["upstream"]
    images = upstream_images(up["repo"], up["branch"], up.get("path", ""))
    if not images:
        raise RuntimeError("upstream returned no images")
    if len(existing) > 20 and len(images) < 0.5 * len(existing):
        raise RuntimeError(
            f"upstream count {len(images)} < half of local {len(existing)}, "
            "keeping local copy")
    changed = 0
    for rel, data in images.items():
        dest = os.path.join(target, rel)
        if rel in existing:
            with open(existing[rel], "rb") as f:
                if hashlib.sha256(f.read()).digest() == \
                        hashlib.sha256(data).digest():
                    continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "wb") as f:
            f.write(data)
        changed += 1
    for rel, full in existing.items():
        if rel not in images:
            os.remove(full)
            changed += 1
    # prune now-empty directories
    for dirpath, dirs, files in os.walk(target, topdown=False):
        if dirpath != target and not dirs and not files:
            os.rmdir(dirpath)
    return "synced", len(images), changed


def build_index(root, manifest):
    base = manifest["base"]
    icons = []
    per_source = []
    for source in manifest["sources"]:
        directory = os.path.join(root, base, source["dir"])
        files = sorted(disk_images(directory))
        per_source.append((source, len(files)))
        for rel in files:
            repo_path = f"{base}/{source['dir']}/{rel}"
            url = ("https://raw.githubusercontent.com/"
                   f"{manifest['repo']}/{manifest['branch']}/"
                   + urllib.parse.quote(repo_path))
            icons.append({"name": os.path.splitext(os.path.basename(rel))[0],
                          "url": url})
    return icons, per_source


def write_if_changed(path, content):
    try:
        with open(path, encoding="utf-8") as f:
            if f.read() == content:
                return False
    except FileNotFoundError:
        pass
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    return True


def readme_section(manifest, per_source, total):
    lines = [MARK_START, "",
             "| 图标集 | 作者 | 来源 | 数量 |",
             "| --- | --- | --- | ---: |"]
    seen = {}
    for source, count in per_source:
        key = (source["dir"].split("/")[0], source["author"],
               source["homepage"])
        seen[key] = seen.get(key, 0) + count
    for (dirname, author, homepage), count in seen.items():
        lines.append(f"| {dirname} | {author} | [{homepage}]"
                     f"({homepage}) | {count} |")
    lines += ["",
              f"共 {total} 个图标，整合订阅链接："
              f"https://raw.githubusercontent.com/{manifest['repo']}/"
              f"{manifest['branch']}/{manifest['base']}/icons-all.json",
              "",
              "## 鸣谢",
              "",
              "感谢以上各位作者的图标作品：fmz200、Toperlock、Krystal0798、"
              "Semporia。图标版权归原作者及各品牌所有，本仓库仅做整合与镜像，"
              "如有侵权请联系删除。每 7 天由 GitHub Action 从各上游仓库自动拉取更新。",
              "", MARK_END, ""]
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--report", default=".github/icon-sync-report.json")
    ap.add_argument("--no-download", action="store_true",
                    help="only rebuild index/README from files on disk")
    args = ap.parse_args()
    root = args.root
    manifest = json.load(open(os.path.join(
        root, ".github", "icon-sources.json"), encoding="utf-8"))
    report = {"synced": [], "local": [], "failed": [], "files_changed": 0}
    for source in manifest["sources"]:
        if not source.get("upstream") or args.no_download:
            report["local"].append(source["dir"])
            continue
        try:
            status, count, changed = sync_source(root, manifest["base"], source)
            report["synced"].append({"dir": source["dir"], "count": count,
                                     "changed": changed})
            report["files_changed"] += changed
            print(f"{status:8s} {source['dir']} icons={count} changed={changed}")
        except Exception as e:  # noqa: BLE001
            report["failed"].append({"dir": source["dir"], "error": str(e)})
            print(f"FAIL {source['dir']}: {e}", file=sys.stderr)
    icons, per_source = build_index(root, manifest)
    index_path = os.path.join(root, manifest["base"], "icons-all.json")
    old_icons = None
    try:
        old_icons = json.load(open(index_path, encoding="utf-8")).get("icons")
    except Exception:  # noqa: BLE001
        pass
    if old_icons != icons:
        now = datetime.now(BEIJING).strftime("%Y-%m-%d %H:%M:%S")
        authors = "、".join(dict.fromkeys(
            s["author"] for s in manifest["sources"]))
        index = {
            "name": "General℡ 图标库",
            "description": f"整合 {authors} 的图标，共 {len(icons)} 个，"
                           f"更新日期：{now}",
            "icons": icons,
        }
        if write_if_changed(index_path, json.dumps(
                index, ensure_ascii=False, indent=2) + "\n"):
            report["files_changed"] += 1
    readme_path = os.path.join(root, manifest["base"], "README.md")
    try:
        readme = open(readme_path, encoding="utf-8").read()
    except FileNotFoundError:
        readme = "# IconSet\n"
    section = readme_section(manifest, per_source, len(icons))
    if MARK_START in readme:
        new_readme = re.sub(re.escape(MARK_START) + r".*?" +
                            re.escape(MARK_END) + r"\n?",
                            section, readme, flags=re.S)
    else:
        new_readme = readme.rstrip() + "\n\n" + section
    if write_if_changed(readme_path, new_readme):
        report["files_changed"] += 1
    report["total_icons"] = len(icons)
    report_path = os.path.join(root, args.report)
    os.makedirs(os.path.dirname(report_path), exist_ok=True)
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    print(f"done: total={len(icons)} synced={len(report['synced'])} "
          f"failed={len(report['failed'])} files_changed={report['files_changed']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

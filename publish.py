#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""extension 分支专用发布器：让扩展版的 Release 与 tag 落在本分支上。

命名体系（本分支今后一律 extension，不用 edge）：
  version        X.Y.Z.0   第 4 位 0=正式版；扩展分支只收正式版
  tag_name       extension-vX.Y.Z.0
  Release 标题   [扩展版] X.Y.Z.0 · <摘要>
  zip 附件       Ibili-X.Y.Z.0-Extension-Store.zip
  make_latest    false

与 main/scripts/publish.py 的关键区别：那份把 target_commitish 写死为
sha_of("main")，扩展版 tag 会挂到 main 的提交上；本脚本取
refs/heads/extension 的 HEAD。

仓库开启 immutable releases，顺序必须是：
  建 draft → 上传全部附件 → 再 publish
发布后附件永久锁定，补传必失败；已发布过的 tag_name 永远不能复用。

用法（GH_TOKEN / GITHUB_TOKEN 需 contents: write）：

  # 只打 tag，不发 Release
  python3 publish.py --version 4.1.8.0 --tag-only

  # 发扩展版 Release（自动建 tag 指向本分支 HEAD）
  python3 publish.py --version 4.1.8.0 \
      --file /path/to/Ibili-4.1.8.0-Extension-Store.zip \
      --title "MV3 扩展版" --notes "……"

  # 用已有 tag 补发 Release
  python3 publish.py --version 4.1.8.0 \
      --file /path/to/Ibili-4.1.8.0-Extension-Store.zip --use-existing-tag
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
import zipfile

API = "https://api.github.com"
REPO = os.environ.get("GITHUB_REPOSITORY", "ElioXBlaze/Ibili")
BRANCH = "extension"
# 第 4 位必须是 0：扩展分支只收正式版；测试版 X.Y.Z.N (N>=1) 留在 main / preview。
SEMVER = re.compile(r"^\d+\.\d+\.\d+\.0$")
TAG_PREFIX = "extension-v"
ASSET_RE = re.compile(r"^Ibili-(\d+\.\d+\.\d+\.0)-Extension-Store\.zip$")


def token() -> str:
    t = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not t:
        sys.exit("缺少 GH_TOKEN / GITHUB_TOKEN（需要 contents: write）")
    return t


def req(method: str, url: str, payload=None, raw: bytes | None = None,
        content_type: str | None = None):
    data = raw if raw is not None else (
        json.dumps(payload, ensure_ascii=False).encode() if payload is not None else None)
    headers = {
        "Authorization": "Bearer " + token(),
        "Accept": "application/vnd.github+json",
        "User-Agent": "Ibili-extension-publisher",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if payload is not None:
        headers["Content-Type"] = "application/json"
    if content_type:
        headers["Content-Type"] = content_type
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=600) as f:
            b = f.read()
            return f.status, (json.loads(b.decode()) if b else {})
    except urllib.error.HTTPError as e:
        b = e.read()
        try:
            return e.code, json.loads(b.decode())
        except Exception:
            return e.code, {"text": b.decode()[:400]}


def die(status, body, what):
    sys.exit("%s 失败：HTTP %s %s" % (what, status, json.dumps(body, ensure_ascii=False)[:400]))


def check_version(version: str) -> None:
    if not SEMVER.match(version):
        sys.exit("版本号必须是 X.Y.Z.0（第 4 位 0=正式版）；扩展分支只收正式版，"
                 "测试版 X.Y.Z.N (N>=1) 留在 main / preview，不发给本分支")


def branch_head() -> str:
    """扩展版 tag 必须指向本分支 HEAD，而不是 main。"""
    st, d = req("GET", "%s/repos/%s/git/ref/heads/%s" % (API, REPO, BRANCH))
    if st != 200:
        die(st, d, "读取 %s 分支" % BRANCH)
    return d["object"]["sha"]


def existing_tag_sha(tag: str) -> str | None:
    st, d = req("GET", "%s/repos/%s/git/ref/tags/%s" % (API, REPO, tag))
    if st == 200:
        return d["object"]["sha"]
    if st == 404:
        return None
    die(st, d, "查询 tag")


def check_name_free(tag: str) -> None:
    """immutable releases 会永久保留已发布过的 tag_name。"""
    st, _ = req("GET", "%s/repos/%s/releases/tags/%s" % (API, REPO, tag))
    if st == 200:
        sys.exit("tag_name %s 已有 Release；不可变发布下不能复用，请递增版本号" % tag)


def make_tag_only(tag: str, sha: str) -> None:
    if existing_tag_sha(tag):
        sys.exit("tag %s 已存在；如需发 Release 请改用默认模式或 --use-existing-tag" % tag)
    check_name_free(tag)
    st, d = req("POST", "%s/repos/%s/git/refs" % (API, REPO),
                {"ref": "refs/tags/" + tag, "sha": sha})
    if st not in (200, 201):
        die(st, d, "创建 tag")
    print("tag %s -> %s（%s 分支 HEAD）已创建" % (tag, sha[:12], BRANCH))


def validate_asset(path: str, version: str) -> bytes:
    """附件名、zip 内 manifest.version、--version 三者必须一致。"""
    if not os.path.exists(path):
        sys.exit("找不到附件: " + path)
    asset = os.path.basename(path)
    m = ASSET_RE.match(asset)
    if not m:
        sys.exit("附件名必须形如 Ibili-%s-Extension-Store.zip，实际: %s" % (version, asset))
    if m.group(1) != version:
        sys.exit("附件名 %s 与 --version %s 不一致" % (asset, version))
    try:
        with zipfile.ZipFile(path) as zf:
            if "manifest.json" not in zf.namelist():
                sys.exit("zip 根目录缺少 manifest.json")
            mf = json.loads(zf.read("manifest.json"))
    except (zipfile.BadZipFile, json.JSONDecodeError) as e:
        sys.exit("zip / manifest.json 无法解析: %s" % e)
    if mf.get("version") != version:
        sys.exit("zip 内 manifest.version=%s 与 --version %s 不一致"
                 % (mf.get("version"), version))
    return open(path, "rb").read()


def publish(version: str, path: str, title: str, notes: str, use_existing_tag: bool) -> None:
    tag = TAG_PREFIX + version
    sha = branch_head()
    check_name_free(tag)

    cur = existing_tag_sha(tag)
    if cur and cur != sha:
        sys.exit("tag %s 已存在但指向 %s，不是 %s 分支 HEAD %s；不能让 Release 挂错分支"
                 % (tag, cur[:12], BRANCH, sha[:12]))
    if use_existing_tag and not cur:
        sys.exit("--use-existing-tag 需要 tag %s 已存在" % tag)
    if cur and not use_existing_tag:
        sys.exit("tag %s 已存在；请加 --use-existing-tag 明确复用" % tag)

    payload = validate_asset(path, version)
    asset = os.path.basename(path)

    body = notes or ("Chromium MV3 扩展版 %s，与脚本版同源，仅收正式版（第 4 位为 0）。"
                     "附件为规范拆分打包的 zip，manifest.json 位于压缩包根目录。"
                     % version)
    st, rel = req("POST", "%s/repos/%s/releases" % (API, REPO), {
        "tag_name": tag,
        "target_commitish": sha,          # ← 本分支，不是 main
        "name": "[扩展版] %s · %s" % (version, title),
        "body": body, "draft": True, "prerelease": False,
    })
    if st not in (200, 201):
        die(st, rel, "建 draft（若提示 tag_name was used by an immutable release，说明该名字已被永久占用）")
    rid = rel["id"]
    print("draft 已建 id=%s tag=%s target=%s" % (rid, tag, sha[:12]))
    try:
        st, a = req("POST", rel["upload_url"].split("{")[0] + "?name=" + asset,
                    raw=payload, content_type="application/zip")
        if st not in (200, 201):
            die(st, a, "上传附件")
        print("附件 %s %d B 已上传" % (asset, len(payload)))
        st, pub = req("PATCH", "%s/repos/%s/releases/%d" % (API, REPO, rid),
                      {"draft": False, "make_latest": "false"})
        if st != 200:
            die(st, pub, "发布（draft → published）")
        print("已发布: %s" % pub.get("html_url"))
        print("tag %s -> %s（%s 分支）make_latest=false" % (tag, sha[:12], BRANCH))
    except SystemExit:
        req("DELETE", "%s/repos/%s/releases/%d" % (API, REPO, rid))
        print("已清理未发布的 draft")
        raise


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--version", required=True)
    ap.add_argument("--file", default="")
    ap.add_argument("--title", default="MV3 扩展版")
    ap.add_argument("--notes", default="")
    ap.add_argument("--tag-only", action="store_true")
    ap.add_argument("--use-existing-tag", action="store_true")
    a = ap.parse_args()
    check_version(a.version)
    if a.tag_only:
        if a.file or a.use_existing_tag:
            sys.exit("--tag-only 不能与 --file / --use-existing-tag 同用")
        make_tag_only(TAG_PREFIX + a.version, branch_head())
    else:
        if not a.file:
            sys.exit("发 Release 需要 --file <zip>；只打 tag 请用 --tag-only")
        publish(a.version, a.file, a.title, a.notes, a.use_existing_tag)
    return 0


if __name__ == "__main__":
    main()

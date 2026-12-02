#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ibili 规范发布器：三条通道共用一套规则，避免版本号、tag、附件顺序再次跑偏。

通道：
  preview    只推 preview 分支（单文件），不打 Release
  stable     draft → 上传 Ibili.user.js → publish，tag = vX.Y.Z
  extension  draft → 上传 zip → publish，tag = edge-vX.Y.Z，标题 [扩展版]

凭据：环境变量 GH_TOKEN 或 GITHUB_TOKEN（需要 contents: write）。
所有 Release 一律「先 draft、传完附件、再 publish」——仓库开启不可变发布，
发布后再补附件会被永久拒绝。

用法示例：
  python3 scripts/publish.py preview --version 4.1.8-beta.1 --file Ibili.user.js
  python3 scripts/publish.py stable --version 4.1.8 --file Ibili.user.js --notes "..."
  python3 scripts/publish.py extension --version 4.1.8 --file pack.zip --title "..."
"""
from __future__ import annotations
import argparse
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request

API = "https://api.github.com"
REPO = os.environ.get("GITHUB_REPOSITORY", "ElioXBlaze/Ibili")
SEMVER = re.compile(r"^\d+\.\d+\.\d+(?:-(?:beta|rc)\.\d+)?$")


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
        "User-Agent": "Ibili-publisher",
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


def sha_of(branch: str) -> str:
    st, d = req("GET", "%s/repos/%s/git/ref/heads/%s" % (API, REPO, branch))
    if st != 200:
        die(st, d, "读取 %s" % branch)
    return d["object"]["sha"]


def load_bytes(path: str) -> bytes:
    """附件可来自本地路径或 http(s) URL；测试版与扩展包不落进 main 根目录。"""
    if path.startswith("http://") or path.startswith("https://"):
        r = urllib.request.Request(path, headers={"User-Agent": "Ibili-publisher"})
        with urllib.request.urlopen(r, timeout=600) as f:
            return f.read()
    if not os.path.exists(path):
        sys.exit("找不到文件: " + path)
    return open(path, "rb").read()


def publish_preview(version: str, path: str) -> None:
    content = load_bytes(path)
    # @icon 是一整行很长的 data URI，元数据块不能按固定字节数截断；
    # 直接在字节流头部窗口里找版本号，避免把整份脚本解码进内存。
    m = re.search(rb"// @version\s+(\S+)", content[:500000])
    declared = m.group(1).decode("ascii", "ignore") if m else None
    if declared != version:
        sys.exit("文件内 @version=%s 与 --version=%s 不一致" %
                 (declared or "缺失", version))
    print("preview: 单文件 %d B，@version %s" % (len(content), version))
    parent = sha_of("main")
    st, blob = req("POST", "%s/repos/%s/git/blobs" % (API, REPO),
                   {"content": base64.b64encode(content).decode(), "encoding": "base64"})
    if st not in (200, 201):
        die(st, blob, "建 blob")
    st, tree = req("POST", "%s/repos/%s/git/trees" % (API, REPO),
                   {"tree": [{"path": "Ibili.user.js", "mode": "100644",
                              "type": "blob", "sha": blob["sha"]}]})
    if st not in (200, 201) or len(tree.get("tree", [])) != 1:
        die(st, tree, "建 tree（必须只含一个文件）")
    st, commit = req("POST", "%s/repos/%s/git/commits" % (API, REPO),
                     {"message": "preview %s" % version, "tree": tree["sha"],
                      "parents": [parent]})
    if st not in (200, 201):
        die(st, commit, "建 commit")
    ref = "heads/preview"
    st, cur = req("GET", "%s/repos/%s/git/ref/%s" % (API, REPO, ref))
    if st == 200:
        st, d = req("PATCH", "%s/repos/%s/git/refs/%s" % (API, REPO, ref),
                    {"sha": commit["sha"], "force": True})
    else:
        st, d = req("POST", "%s/repos/%s/git/refs" % (API, REPO),
                    {"ref": "refs/" + ref, "sha": commit["sha"]})
    if st not in (200, 201):
        die(st, d, "更新 preview")
    print("preview 已更新 -> https://raw.githubusercontent.com/%s/preview/Ibili.user.js" % REPO)


def publish_release(version: str, path: str, channel: str, notes: str, title: str) -> None:
    payload = load_bytes(path)
    tag = ("v%s" if channel == "stable" else "edge-v%s") % version
    asset = "Ibili.user.js" if channel == "stable" else os.path.basename(path)
    default_name = ("v%s · %s" % (version, title)) if channel == "stable" else \
                   ("[扩展版] %s · %s" % (version, title))
    body = notes or ("稳定版订阅：https://raw.githubusercontent.com/%s/main/Ibili.user.js\n"
                     "先行版订阅：https://raw.githubusercontent.com/%s/preview/Ibili.user.js" %
                     (REPO, REPO))
    # 预检：同名 Release / tag 已存在就拒绝，避免撞上不可变发布保留名
    st, _ = req("GET", "%s/repos/%s/releases/tags/%s" % (API, REPO, tag))
    if st == 200:
        sys.exit("tag_name %s 已有 Release；不可变发布下不能复用，请递增版本号" % tag)

    st, rel = req("POST", "%s/repos/%s/releases" % (API, REPO), {
        "tag_name": tag, "target_commitish": sha_of("main"),
        "name": default_name, "body": body, "draft": True, "prerelease": False,
    })
    if st not in (200, 201):
        die(st, rel, "建 draft（若提示 tag_name was used by an immutable release，说明该名字已被永久占用）")
    rid = rel["id"]
    print("%s: draft 已建 id=%s tag=%s" % (channel, rid, tag))
    try:
        st, asset_resp = req("POST", rel["upload_url"].split("{")[0] + "?name=" + asset,
                             raw=payload,
                             content_type="application/javascript" if asset.endswith(".js")
                             else "application/zip")
        if st not in (200, 201):
            die(st, asset_resp, "上传附件")
        print("%s: 附件 %s %d B 已上传" % (channel, asset, len(payload)))
        st, pub = req("PATCH", "%s/repos/%s/releases/%d" % (API, REPO, rid),
                      {"draft": False,
                       "make_latest": "true" if channel == "stable" else "false"})
        if st != 200:
            die(st, pub, "发布（draft → published）")
        print("%s: 已发布 %s" % (channel, pub.get("html_url")))
    except SystemExit:
        req("DELETE", "%s/repos/%s/releases/%d" % (API, REPO, rid))
        print("已清理未发布的 draft，避免留下垃圾")
        raise


def main() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ["preview", "stable", "extension"]:
        p = sub.add_parser(name)
        p.add_argument("--version", required=True)
        p.add_argument("--file", required=True)
        p.add_argument("--notes", default="")
        p.add_argument("--title", default="功能与兼容更新")
    a = ap.parse_args()
    if not SEMVER.match(a.version):
        sys.exit("版本号不符合 X.Y.Z / X.Y.Z-beta.N: " + a.version)
    if a.cmd == "preview":
        if "-" not in a.version:
            print("[warn] 先行版通常使用 -beta.N / -rc.N；正式版请用 stable 通道")
        publish_preview(a.version, a.file)
    else:
        if "-" in a.version:
            sys.exit("正式 Release 不接受预发布版本号；测试版请走 preview 通道")
        publish_release(a.version, a.file, a.cmd, a.notes, a.title)
    return 0


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ibili 仓库规范校验。本地与 CI 共用，退出码 0 = 合规。

用法：
    python3 scripts/validate_repo.py [--root .] [--check-preview]
"""
from __future__ import annotations
import argparse
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request

STABLE = "https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"
PREVIEW = "https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js"
LANGUAGES = ["", ".en", ".zh-HK", ".zh-TW", ".ja", ".ko", ".es", ".th", ".vi", ".id", ".ru"]
READMES = ["README%s.md" % s for s in LANGUAGES]
FORBIDDEN_DOCS = ["换核", "融合层", "美化层", "血统", "祖源", "单文件转译",
                  "BiliPad", "#bewly", "core swap", "merge layer", "lineage",
                  "transpilation", "edge-4.1.7"]

errors: list[str] = []
notes: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def read(path: str) -> str:
    return io.open(path, encoding="utf-8", errors="ignore").read()


def check_root(root: str) -> None:
    zips = [f for f in os.listdir(root) if f.endswith(".zip")]
    if zips:
        fail("main 根目录不允许放置扩展包: %s" % zips)
    for name in ["Ibili.user.js", "LICENSE", "PRIVACY.md", "EDGE_SUBMISSION.md",
                 "RELEASE_CHANNELS.md", "scripts/publish.py", "scripts/validate_repo.py"]:
        if not os.path.exists(os.path.join(root, name)):
            fail("缺少必需文件: %s" % name)
    for f in READMES:
        if not os.path.exists(os.path.join(root, f)):
            fail("缺少语言版 README: %s" % f)


def check_script(root: str) -> None:
    p = os.path.join(root, "Ibili.user.js")
    if not os.path.exists(p):
        return
    s = read(p)
    head = "\n".join(s.split("\n")[:80])
    if "// @name         Ibili" not in head:
        fail("@name 不是 Ibili")
    if "// @namespace    https://ibili.app/" not in head:
        fail("@namespace 被改动（会丢失用户数据）")
    m = re.search(r"// @version\s+(\S+)", head)
    if not m or not re.match(r"^\d+\.\d+\.\d+(?:-(?:beta|rc)\.\d+)?$", m.group(1)):
        fail("@version 不符合 X.Y.Z / X.Y.Z-beta.N 规范: %s" % (m.group(1) if m else "缺失"))
    if head.count("// @description") != 12:
        fail("@description 应为 1 条默认 + 11 语，实际 %d 条" % head.count("// @description"))
    for k in ["// @updateURL", "// @downloadURL"]:
        if k in head:
            fail("不应声明 %s（订阅地址由分支提供）" % k)
    # 前缀拆开写，避免本文件自身被误判为含有凭据
    for k in ["qun.qq.com", "github" + "_pat_"]:
        if k in s:
            fail("脚本内含明令禁止的字串: %s" % k)


def check_docs(root: str) -> None:
    for f in READMES:
        p = os.path.join(root, f)
        if not os.path.exists(p):
            continue
        s = read(p)
        if STABLE not in s:
            fail("%s 缺少稳定版订阅地址" % f)
        if PREVIEW not in s:
            fail("%s 缺少先行版订阅地址" % f)
        links = len(re.findall(r"README(?:\.[\w-]+)?\.md", s))
        if links < 10:
            fail("%s 语言互链不足 10 条（实际 %d）" % (f, links))
        for w in FORBIDDEN_DOCS:
            if w in s:
                fail("%s 含不规范措辞: %s" % (f, w))
    for f in ["PRIVACY.md", "EDGE_SUBMISSION.md", "RELEASE_CHANNELS.md"]:
        p = os.path.join(root, f)
        if os.path.exists(p):
            s = read(p)
            for w in FORBIDDEN_DOCS:
                if w in s:
                    fail("%s 含不规范措辞: %s" % (f, w))


def check_preview_branch(repo: str) -> None:
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        notes.append("未设置 GH_TOKEN，跳过 preview 分支远端校验")
        return
    url = "https://api.github.com/repos/%s/git/trees/preview" % repo
    req = urllib.request.Request(url, headers={
        "Authorization": "Bearer " + token,
        "Accept": "application/vnd.github+json",
        "User-Agent": "Ibili-validate",
    })
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            tree = json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        fail("preview 分支读取失败: HTTP %s" % e.code)
        return
    paths = [x["path"] for x in tree.get("tree", [])]
    if paths != ["Ibili.user.js"]:
        fail("preview 分支应只含 Ibili.user.js，实际: %s" % paths)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument("--repo", default="ElioXBlaze/Ibili")
    ap.add_argument("--check-preview", action="store_true")
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    check_root(root)
    check_script(root)
    check_docs(root)
    if a.check_preview:
        check_preview_branch(a.repo)
    for n in notes:
        print("[skip] " + n)
    if errors:
        for e in errors:
            print("[FAIL] " + e)
        print("\n校验失败：%d 项" % len(errors))
        return 1
    print("校验通过：目录结构、脚本元数据、11 语文档、发布通道全部合规")
    return 0


if __name__ == "__main__":
    sys.exit(main())

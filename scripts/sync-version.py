#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""发布前版本同步：@version + 脚本内版本语义字面量 + version.json 指针一次改完。

版本规则见 docs/versioning.md；脚本体与发布器共用同一份真值，避免升版漏改。
用法：
    python3 scripts/sync-version.py 4.3.6.1 --root . --branch preview \
        --pointer preview --out /path/Ibili.preview.user.js

说明：
  * 只替换「版本语义上下文」里的字面量（口径①，14 处），不碰历史注释、
    spmid 等形似版本号的数值；朴素全文比对会把 306 种数字全部误报。
  * preview 变体复用 publish.to_branch_variant，保证两条地址与发布器同源。
  * 默认不写回 --root 的 Ibili.user.js：main 只放末位 0 的正式版。
"""
from __future__ import annotations
import argparse
import io
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from publish import declared_version, to_preview_branch_variant  # noqa: E402

VERSION_RE = re.compile(r"^\d+\.\d+\.\d+(?:\.\d+)?$")
# 口径①：version:/build:/||/__IB_VER__=/TAG= 后接引号包住的 X.Y.Z.N
CTX = r"((?:version\s*[:=]|build\s*[:=]|\|\||__IB_VER__\s*=|TAG\s*=)\s*\(?\s*')"
CTX_RE = re.compile(CTX + r"(\d+\.\d+\.\d+\.\d+)(')")
META_START = re.compile(r"^\s*// ==UserScript==\s*$")
META_END = re.compile(r"^\s*// ==/UserScript==\s*$")
HEAD_VER = re.compile(r"^\s*// @version\s+")


def assert_source(text: str, old: str, manifest: str | None = None, new: str | None = None) -> None:
    """L3 V2 fail-fast：头部 @version 唯一 + 清单版本/count/sourceSha256（原 14 处语义字面量退役）。"""
    ls = text.split("\n")
    a = next((i for i, x in enumerate(ls) if META_START.match(x)), None)
    b = next((i for i, x in enumerate(ls) if META_END.match(x)), None)
    if a is None or b is None or b < a:
        sys.exit("元数据块边界缺失（同步中止）")
    v = [x for x in ls[a:b + 1] if HEAD_VER.match(x)]
    if len(v) != 1 or not re.match(r"^\s*// @version\s+" + re.escape(old) + r"\s*$", v[0]):
        sys.exit("元数据块内 // @version 应恰 1 行且值为 %s，实际 %d 行（同步中止）" % (old, len(v)))
    sem = CTX_RE.findall(text)
    if sem:
        sys.exit("骨架内不应再有版本语义字面量，实际 %d 处（同步中止）" % len(sem))
    if manifest:
        try:
            m = json.loads(io.open(manifest, encoding="utf-8").read())
        except Exception as e:
            sys.exit("清单不可读（同步中止）: %s" % str(e)[:100])
        if m.get("sourceVersion") != old or m.get("count") != len(m.get("modules", [])):
            sys.exit("清单 sourceVersion/count 与源态不一致（同步中止）")
        if not re.match(r"^[0-9a-f]{64}$", m.get("sourceSha256", "")):
            sys.exit("清单 sourceSha256 缺失或形态错（同步中止）")


def sync_manifest(path: str, new: str) -> None:
    data = json.loads(io.open(path, encoding="utf-8").read())
    data["sourceVersion"] = new
    io.open(path, "w", encoding="utf-8", newline="").write(
        json.dumps(data, ensure_ascii=False, indent=1) + "\n")


def sync_script(text: str, old: str, new: str) -> tuple[str, int]:
    head_pat = r"(// @version\s+)" + re.escape(old)
    text, h = re.subn(head_pat, lambda m: m.group(1) + new, text, count=1)
    if h != 1:
        sys.exit("头部 @version 未找到 %s（同步中止）" % old)
    return text, h


def sync_pointer(root: str, version: str, which: str) -> None:
    p = os.path.join(root, "assets", "version.json")
    data = json.loads(io.open(p, encoding="utf-8").read())
    keys = {"preview": ["preview"], "both": ["main", "preview"], "none": []}[which]
    for k in keys:
        data["versions"][k] = version
    io.open(p, "w", encoding="utf-8", newline="").write(
        json.dumps(data, ensure_ascii=False, indent=1) + "\n")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("version", help="X.Y.Z.N，见 docs/versioning.md")
    ap.add_argument("--root", default=".")
    ap.add_argument("--out", required=True, help="输出脚本路径（不写回 main）")
    ap.add_argument("--branch", choices=["main", "preview"], default="main")
    ap.add_argument("--pointer", choices=["preview", "both", "none"], default="none")
    ap.add_argument("--manifest", default=None, help="V2：源分支 modules/manifest.json 本地副本")
    a = ap.parse_args()
    if not VERSION_RE.match(a.version):
        sys.exit("版本号不合规: %s" % a.version)
    src = os.path.join(a.root, "Ibili.user.js")
    raw = io.open(src, "rb").read()
    old = declared_version(raw)
    if not old:
        sys.exit("源文件缺少 @version")
    text = raw.decode("utf-8", "surrogateescape")
    assert_source(text, old, a.manifest, a.version)
    text, n = sync_script(text, old, a.version)
    if n != 1:
        sys.exit("头部 @version 应恰 1 处，实际 %d（中止，避免半同步）" % n)
    if a.manifest:
        sync_manifest(a.manifest, a.version)
    out = text.encode("utf-8", "surrogateescape")
    if a.branch == "preview":
        out = to_preview_branch_variant(out)
    d = os.path.dirname(os.path.abspath(a.out))
    os.makedirs(d, exist_ok=True)
    io.open(a.out, "wb").write(out)
    if a.pointer != "none":
        sync_pointer(a.root, a.version, a.pointer)
    print("同步 %s -> %s：@version 1 处（V2 骨架）+ 清单 %s + 指针 %s；输出 %s（%d B，分支 %s）"
          % (old, a.version, "已同步" if a.manifest else "未提供", a.pointer, a.out, len(out), a.branch))
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ibili 发布器 · 双通道独立更新版。

版本规则（项目自定义，非 semver；权威说明见 docs/versioning.md）：
    X.Y.Z.N   N = 0 → X.Y.Z 的正式版
              N > 0 → 下一个正式版 X.Y.(Z+1).0 的第 N 个测试版（beta）
    X.Y.Z     历史正式版写法，等价 N = 0，只读兼容，不再新发
    数字严格升序且与发布顺序一致：X.Y.Z.0 < X.Y.Z.1 < … < X.Y.(Z+1).0

通道：
    preview    X.Y.Z.N(N>0 下一位正式版的测试版 / N=0 正式版) → 先行源分支树 + 发 preview Release（过渡期说明）
               tag = preview-vX.Y.Z.N，prerelease = (N>0)，make_latest 恒 false
    stable     X.Y.Z.0 → 两源分支树 + 发行 tag + 0 附件 Release
    launcher   L 谱系 X.Y.Z.N → 只动 main 上两个启动器 + launcher-v tag / 0 附件 Release
               main tag = vX.Y.Z.0（latest）；preview tag = preview-vX.Y.Z.0
    sync-main  把本地仓库文件批量提交到 main（不打 tag / 不发 Release）
    preview 分支树白名单：Ibili.user.js + docs/release-spec.md，
               规范镜像与 main 逐字相同，每次重建 preview 树都必须带上。
    extension  扩展版 zip → edge-vX.Y.Z.N，make_latest false

两条通道的脚本各自声明 @updateURL / @downloadURL 指向本分支的 raw 地址，
因此订阅 main 与订阅 preview 的用户由各自的更新地址驱动，互不串版。

凭据：GH_TOKEN 或 GITHUB_TOKEN（contents: write）。
仓库开启不可变发布：一律 draft → 上传全部附件 → 再 publish；tag_name 永不复用。
Release 标题 / tag / 标志位 / 正文描述模板见 docs/release-spec.md（开发者总纲）。
"""
from __future__ import annotations
import argparse
import base64
import glob
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request

API = "https://api.github.com"
REPO = os.environ.get("GITHUB_REPOSITORY", "ElioXBlaze/Ibili")
STABLE = "https://raw.githubusercontent.com/%s/main/Ibili.user.js" % REPO
PREVIEW = "https://raw.githubusercontent.com/%s/preview/Ibili.user.js" % REPO
VERSION_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$")
MSG = "Sync release policy / 11-language READMEs / channel update URLs"
SPEC_PATH = "docs/release-spec.md"
PREVIEW_TREE = ["Ibili.user.js", SPEC_PATH]
PREVIEW_LAUNCHER = "https://raw.githubusercontent.com/%s/main/Ibili.preview.user.js" % REPO
LAUNCHER_FILES = {"main": "Ibili.user.js", "preview": "Ibili.preview.user.js"}
SOURCE_ROOTS = {"main": "stable-version-source", "preview": "pre-version-source"}
WANT_META = {"main": STABLE, "preview": PREVIEW, "preview-launcher": PREVIEW_LAUNCHER}


def next_stable(base: str) -> str:
    """beta 奔向的下一个正式版；X / Y 位按 docs/versioning.md 递推进位。"""
    x, y, z = (int(v) for v in base.split("."))
    z += 1
    if z > 9:
        z, y = 0, y + 1
    if y > 9:
        y, x = 0, x + 1
    return "%d.%d.%d.0" % (x, y, z)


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


def version_info(version: str):
    """返回 (三段前缀, 测试序号 N)；三位历史写法视为 N=0。"""
    m = VERSION_RE.match(version)
    if not m:
        sys.exit("版本号不符合 X.Y.Z.N（N=0 正式 / N>0 下一位正式版的第 N 个测试版；见 docs/versioning.md）: " + version)
    return "%s.%s.%s" % (m.group(1), m.group(2), m.group(3)), int(m.group(4) or 0)


def load_bytes(path: str) -> bytes:
    if path.startswith("http://") or path.startswith("https://"):
        r = urllib.request.Request(path, headers={"User-Agent": "Ibili-publisher"})
        with urllib.request.urlopen(r, timeout=600) as f:
            return f.read()
    if not os.path.exists(path):
        sys.exit("找不到文件: " + path)
    return open(path, "rb").read()


def declared_version(content: bytes) -> str | None:
    # @icon 是超长 data URI，只在头部窗口里找版本号，避免整份脚本解码进内存
    m = re.search(rb"// @version\s+(\S+)", content[:500000])
    return m.group(1).decode("ascii", "ignore") if m else None


def check_channel_meta(content: bytes, version: str, channel: str) -> None:
    """L3：第三参语义由「分支」改「通道」（R5 第 2 冲突点）。

    preview 过渡期仍接受旧址 PREVIEW；main 上的先行启动器用 preview-launcher 通道。
    """
    if channel not in WANT_META:
        sys.exit("未知通道 %s" % channel)
    want = WANT_META[channel]
    head = content[:500000].decode("utf-8", "ignore")
    v = declared_version(content)
    if v != version:
        sys.exit("文件内 @version=%s 与 --version=%s 不一致" % (v or "缺失", version))
    for key in ("// @updateURL", "// @downloadURL"):
        m = re.search(re.escape(key) + r"\s+(\S+)", head)
        if not m or m.group(1) != want:
            sys.exit("%s 通道的 %s 必须指向 %s（实际 %s）" %
                     (channel, key, want, m.group(1) if m else "缺失"))


def to_launcher_variant(content: bytes, channel: str) -> bytes:
    """L3：两张启动器各自成型——SOURCE 与两条订阅地址按通道一次改完，正文无损。"""
    if channel not in SOURCE_ROOTS:
        sys.exit("未知启动器通道 %s" % channel)
    src, want = SOURCE_ROOTS[channel], WANT_META["main" if channel == "main" else "preview-launcher"]
    text = content.decode("utf-8", "surrogateescape")
    text = re.sub(r"var SOURCE = '[^']+'", "var SOURCE = '%s'" % src, text)
    text = re.sub(r"all assets hosted on [a-z-]+", "all assets hosted on " + src, text)
    text = re.sub(r"(ib\.modules\.v2 · )[a-z-]+( \*/)", lambda m: m.group(1) + src + m.group(2), text)
    for key in ("// @updateURL", "// @downloadURL"):
        text = re.sub(re.escape(key) + r"\s+\S+", lambda m, k=key, w=want: k + "    " + w, text)
    return text.encode("utf-8", "surrogateescape")


def to_preview_branch_variant(content: bytes) -> bytes:
    """L3 过渡期：preview 分支 Ibili.user.js 保留旧订阅地址，SOURCE 指先行源分支。"""
    text = content.decode("utf-8", "surrogateescape")
    text = re.sub(r"var SOURCE = '[^']+'", "var SOURCE = 'pre-version-source'", text)
    text = re.sub(r"all assets hosted on [a-z-]+", "all assets hosted on pre-version-source", text)
    text = re.sub(r"(ib\.modules\.v2 · )[a-z-]+( \*/)", r"\g<1>pre-version-source\g<2>", text)
    for key in ("// @updateURL", "// @downloadURL"):
        text = re.sub(re.escape(key) + r"\s+\S+", lambda m, k=key, w=PREVIEW: k + "    " + w, text)
    return text.encode("utf-8", "surrogateescape")


def check_launcher_pair(main_js: bytes, preview_launcher: bytes, version: str) -> None:
    """L3：两张启动器各自 check/commit，不再由 to_branch_variant 派生单文件。"""
    check_channel_meta(main_js, version, "main")
    check_channel_meta(preview_launcher, version, "preview-launcher")
    a = main_js.decode("utf-8", "surrogateescape")
    b = preview_launcher.decode("utf-8", "surrogateescape")
    for tag, t, want in [("main", a, "stable-version-source"),
                         ("preview", b, "pre-version-source")]:
        if "var SOURCE = '%s'" % want not in t:
            sys.exit("%s 启动器 SOURCE 应为 %s" % (tag, want))
        if "// @name         Ibili" not in t or "// @namespace    https://ibili.app/" not in t:
            sys.exit("%s 启动器 @name/@namespace 被改" % tag)


def to_branch_variant(content: bytes, branch: str) -> bytes:
    """同一份脚本体，只把两条更新地址改写成目标分支地址；全文无损往返。"""
    want = STABLE if branch == "main" else PREVIEW
    text = content.decode("utf-8", "surrogateescape")
    for key in ("// @updateURL", "// @downloadURL"):
        text = re.sub(re.escape(key) + r"\s+\S+", lambda m, k=key, w=want: k + "    " + w, text)
    return text.encode("utf-8", "surrogateescape")


def sha_of(branch: str) -> str:
    st, d = req("GET", "%s/repos/%s/git/ref/heads/%s" % (API, REPO, branch))
    if st != 200:
        die(st, d, "读取 %s" % branch)
    return d["object"]["sha"]


def blob(content: bytes) -> str:
    st, d = req("POST", "%s/repos/%s/git/blobs" % (API, REPO),
                {"content": base64.b64encode(content).decode(), "encoding": "base64"})
    if st not in (200, 201):
        die(st, d, "建 blob")
    return d["sha"]


def commit_files(branch: str, files: dict[str, bytes], message: str) -> str:
    """基于分支当前 tree 增量提交多个文件，返回新 commit sha。"""
    parent = sha_of(branch)
    st, pc = req("GET", "%s/repos/%s/git/commits/%s" % (API, REPO, parent))
    if st != 200:
        die(st, pc, "读取父 commit")
    entries = []
    for path, data in files.items():
        entries.append({"path": path, "mode": "100644", "type": "blob", "sha": blob(data)})
    st, tree = req("POST", "%s/repos/%s/git/trees" % (API, REPO),
                   {"base_tree": pc["tree"]["sha"], "tree": entries})
    if st not in (200, 201):
        die(st, tree, "建 tree")
    st, commit = req("POST", "%s/repos/%s/git/commits" % (API, REPO),
                     {"message": message, "tree": tree["sha"], "parents": [parent]})
    if st not in (200, 201):
        die(st, commit, "建 commit")
    ref = "heads/" + branch
    st, cur = req("GET", "%s/repos/%s/git/ref/%s" % (API, REPO, ref))
    if st == 200:
        st, d = req("PATCH", "%s/repos/%s/git/refs/%s" % (API, REPO, ref),
                    {"sha": commit["sha"], "force": True})
    else:
        st, d = req("POST", "%s/repos/%s/git/refs" % (API, REPO),
                    {"ref": "refs/" + ref, "sha": commit["sha"]})
    if st not in (200, 201):
        die(st, d, "更新 " + branch)
    print("%s: 提交 %s（%d 个文件）-> %s" % (branch, commit["sha"][:8], len(files), "https://github.com/%s/tree/%s" % (REPO, branch)))
    return commit["sha"]


def push_preview_file(content: bytes, version: str, message: str) -> str:
    """preview 分支白名单树：主脚本 + 开发者总纲镜像（与 main 逐字相同）。"""
    parent = sha_of("main")
    spec = load_bytes(SPEC_PATH)
    entries = [{"path": "Ibili.user.js", "mode": "100644",
                "type": "blob", "sha": blob(content)},
               {"path": SPEC_PATH, "mode": "100644",
                "type": "blob", "sha": blob(spec)}]
    st, tree = req("POST", "%s/repos/%s/git/trees" % (API, REPO), {"tree": entries})
    if st not in (200, 201) or len(tree.get("tree", [])) != len(PREVIEW_TREE):
        die(st, tree, "建 preview tree（白名单恰好 2 条）")
    st, commit = req("POST", "%s/repos/%s/git/commits" % (API, REPO),
                     {"message": message, "tree": tree["sha"], "parents": [parent]})
    if st not in (200, 201):
        die(st, commit, "建 preview commit")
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
    print("preview: 白名单树 %d 条，主脚本 %d B，@version %s"
          % (len(PREVIEW_TREE), len(content), version))
    return commit["sha"]


def check_tag_free(tag: str) -> None:
    st, _ = req("GET", "%s/repos/%s/releases/tags/%s" % (API, REPO, tag))
    if st == 200:
        sys.exit("tag_name %s 已有 Release；不可变发布下不能复用，请递增版本号" % tag)
    st, _ = req("GET", "%s/repos/%s/git/ref/tags/%s" % (API, REPO, tag))
    if st == 200:
        sys.exit("tag %s 已存在；不可变发布下不能复用，请递增版本号" % tag)


def api(method: str, path: str, payload=None):
    """F1/R：相对 /repos/<REPO> 的 API 调用（launcher 通道原调用未定义的 api，本轮补齐）。"""
    st, d = req(method, API + "/repos/" + REPO + path, payload)
    if st not in (200, 201):
        die(st, d, "%s %s" % (method, path))
    return d


BARE_MENTION = re.compile(r"(?<![A-Za-z0-9_`@])@[A-Za-z][A-Za-z0-9]*")


def strip_code_spans(text: str) -> str:
    return re.sub(r"`[^`]*`", "", text)


def reject_bare_mentions(body: str) -> None:
    """docs/release-spec.md §4.6 / §5.1：裸 @ 会被 GitHub 解析成用户提及并派生 Contributors。"""
    hits = sorted(set(m.group(0) for m in BARE_MENTION.finditer(strip_code_spans(body))))
    if hits:
        sys.exit("Release 正文含裸 @ 提及 %s；元数据名请用反引号（docs/release-spec.md §4.6 / §5.1）"
                 % ", ".join(hits))


def release(tag: str, title: str, body: str, target: str, asset_name: str,
            payload: bytes, prerelease: bool, make_latest: bool) -> None:
    reject_bare_mentions(body)
    check_tag_free(tag)
    st, rel = req("POST", "%s/repos/%s/releases" % (API, REPO), {
        "tag_name": tag, "target_commitish": target, "name": title, "body": body,
        "draft": True, "prerelease": prerelease,
    })
    if st not in (200, 201):
        die(st, rel, "建 draft（若提示 immutable release，说明该名字已被永久占用）")
    rid = rel["id"]
    print("%s: draft id=%s tag=%s" % (target, rid, tag))
    try:
        st, up = req("POST", rel["upload_url"].split("{")[0] + "?name=" + asset_name,
                     raw=payload,
                     content_type="application/javascript" if asset_name.endswith(".js")
                     else "application/zip")
        if st not in (200, 201):
            die(st, up, "上传附件")
        st, pub = req("PATCH", "%s/repos/%s/releases/%d" % (API, REPO, rid),
                      {"draft": False, "make_latest": "true" if make_latest else "false"})
        if st != 200:
            die(st, pub, "发布（draft → published）")
        print("%s: 已发布 %s" % (tag, pub.get("html_url")))
    except SystemExit:
        req("DELETE", "%s/repos/%s/releases/%d" % (API, REPO, rid))
        print("已清理未发布的 draft")
        raise


def check_release_target(tag: str, commit: str, source_branch: str) -> None:
    """M5 / K94：immutable 锁 tag 前先复核 tag→commit ID 指向源分支 HEAD，打错只能发新版号。"""
    st, d = req("GET", "%s/repos/%s/git/ref/tags/%s" % (API, REPO, tag))
    if st == 200:
        sys.exit("tag %s 已存在，不可复用（immutable）" % tag)
    st, h = req("GET", "%s/repos/%s/git/ref/heads/%s" % (API, REPO, source_branch))
    if st != 200 or h.get("object", {}).get("sha") != commit:
        sys.exit("发行 tag 必须打在 %s HEAD（%s），实际 %s"
                 % (source_branch, commit[:12], h.get("object", {}).get("sha", "?")[:12]))

def release_source(tag: str, title: str, body: str, source_branch: str,
                   commit: str, make_latest: bool) -> None:
    """M5 发行版：只发源分支所有文件 = 分支树即产物 + tag + 0 附件 + 自动 Source code 归档。"""
    reject_bare_mentions(body)
    check_tag_free(tag)
    check_release_target(tag, commit, source_branch)
    st, rel = req("POST", "%s/repos/%s/releases" % (API, REPO), {
        "tag_name": tag, "target_commitish": commit, "name": title, "body": body,
        "draft": True, "prerelease": False,
    })
    if st not in (200, 201):
        die(st, rel, "建发行 draft")
    rid = rel["id"]
    try:
        # 0 附件：不上传任何 asset；GitHub 按 tag 快照自动提供 Source code (zip/tar.gz)
        st, pub = req("PATCH", "%s/repos/%s/releases/%d" % (API, REPO, rid),
                      {"draft": False, "make_latest": "true" if make_latest else "false"})
        if st != 200:
            die(st, pub, "发布发行版")
        print("%s: 已发布（0 附件，自动归档 = %s tree @ %s）"
              % (tag, source_branch, commit[:12]))
    except SystemExit:
        req("DELETE", "%s/repos/%s/releases/%d" % (API, REPO, rid))
        raise


def common_body(version: str, beta: int, extra: str = "") -> str:
    kind = "正式版" if beta == 0 else "奔向下一个正式版的第 %d 个测试版（先行版）" % beta
    # 描述正文不与具体版本号挂钩：版本真值只在 @version / tag / Release name
    del version
    return ("Ibili · %s\n\n"
            "版本规则见 docs/versioning.md：末位 0 为 X.Y.Z 正式版，"
            "末位 N>0 为下一个正式版 X.Y.(Z+1).0 的第 N 个测试版。\n\n"
            "稳定版订阅（自动更新）：%s\n"
            "先行版订阅（自动更新）：%s\n\n"
            "`@updateURL` / `@downloadURL` 元数据写在各自脚本里，订阅哪条只从哪条更新，互不串版。\n"
            "反馈：QQ 群 1134860332（附截图与自检输出）。\n%s" %
            (kind, STABLE, PREVIEW_LAUNCHER, ("\n" + extra if extra else "")))


def publish_preview(version: str, path: str, title: str, notes: str) -> None:
    base, beta = version_info(version)
    content = load_bytes(path)
    check_channel_meta(content, version, "preview")
    push_preview_file(content, version, "preview %s" % version)
    launcher = to_launcher_variant(content, "preview")
    check_channel_meta(launcher, version, "preview-launcher")
    commit_files("main", {LAUNCHER_FILES["preview"]: launcher}, "preview %s" % version)
    tag = "preview-v%s" % version
    # 标题按 docs/release-spec.md §3.5 模板；--title 保留参数兼容 workflow，不进标题
    del title
    if beta == 0:
        name = "[先行版·正式] Ibili %s" % version
    else:
        name = "[先行版·测试] Ibili %s（%s beta%d）" % (version, next_stable(base), beta)
    release(tag, name,
            notes or common_body(version, beta, "本次仅发布先行版，main 稳定版未改动。"),
            "preview", "Ibili.user.js", content, beta > 0, False)
    print("preview 订阅地址 %s（main 上的先行启动器）" % PREVIEW_LAUNCHER)


def publish_stable(version: str, path: str, title: str, notes: str) -> None:  # 旧通道，M5 起退役登记
    base, beta = version_info(version)
    if beta != 0:
        sys.exit("stable 通道只接受正式版 X.Y.Z.0；测试版（末位非 0）请用 preview 通道")
    main_js = load_bytes(path)
    preview_launcher = to_launcher_variant(main_js, "preview")
    check_launcher_pair(main_js, preview_launcher, version)
    preview_js = to_preview_branch_variant(main_js)
    check_channel_meta(preview_js, version, "preview")
    commit_files("main", {LAUNCHER_FILES["main"]: main_js,
                          LAUNCHER_FILES["preview"]: preview_launcher}, "stable %s" % version)
    push_preview_file(preview_js, version, "preview %s (stable sync)" % version)
    body = notes or common_body(version, 0)
    del title
    release("v%s" % version, "Ibili %s · 正式版" % version, body,
            "main", "Ibili.user.js", main_js, False, True)
    release("preview-v%s" % version, "[先行版·正式] Ibili %s" % version, body,
            "preview", "Ibili.user.js", preview_js, False, False)


def publish_source(version: str, source_branch: str, notes: str) -> None:
    base, beta = version_info(version)
    if beta != 0: sys.exit("发行版只接受 X.Y.Z.0")
    if source_branch not in ("stable-version-source", "pre-version-source"):
        sys.exit("发行 tag 必须打在两条资源源分支之一")
    commit = sha_of(source_branch)
    tag = "v%s" % version if source_branch == "stable-version-source" else "preview-v%s" % version
    name = "Ibili %s · 正式版" % version
    body = notes or ("Ibili · %s 发行版\n\n只发源分支所有文件：分支树即产物 + tag + 0 附件，"
                     "GitHub 自动源码归档按 tag 快照提供。\n"
                     "启动器 1.0.0.0 谱系独立更新，互不触发；版本规则见 docs/versioning.md。\n"
                     "反馈：QQ 群 1134860332（附截图与自检输出）。" % version)
    release_source(tag, name, body, source_branch, commit, source_branch == "stable-version-source")



def publish_preview_source(version: str, source_branch: str, notes: str) -> None:
    """M7：发 preview（测试版）落在 M5 的 source 通道上：tag 打先行源 HEAD + 0 附件 +
    """M7：发 preview（测试版）落在 M5 的 source 通道上：tag 打先行源 HEAD + 0 附件 +
    immutable + 发布证明；不走旧 publish_preview（推脚本 + 1 附件，M5 起退役登记）。
    **本入口为 M7 历史归档通道，不得用于现行测试版发行**（现行走 §3.6.1(b) + §4.2 例外）。"""
    base, beta = version_info(version)
    if beta == 0: sys.exit("preview-source 只接受测试版 X.Y.Z.N（N>0）")
    if source_branch != "pre-version-source": sys.exit("先行测试版 tag 必须打在 pre-version-source")
    commit = sha_of(source_branch)
    tag = "preview-v%s" % version
    name = "[先行版·测试] Ibili %s（%s beta%d）" % (version, next_stable(base), beta)
    body = notes or ("Ibili · %s 先行测试版\n\n只发先行源分支所有文件：分支树即产物 + tag + 0 附件，"
                     "GitHub 自动源码归档按 tag 快照提供。\n启动器为独立谱系，互不触发；"
                     "版本规则见 docs/versioning.md。\n反馈：QQ 群 1134860332（附截图与自检输出）。"
                     % version)
    release_source(tag, name, body, source_branch, commit, False)
    print("preview-source 发行 %s → %s @ %s（0 附件 / immutable）" % (tag, source_branch, commit[:12]))

def publish_sync_main(root: str, message: str) -> None:
    names = ["Ibili.user.js", "Ibili.preview.user.js", "LICENSE", ".gitignore", ".gitattributes", ".mailmap",
             "scripts/publish.py", "scripts/validate-repo.py", "scripts/sync-version.py",
             ".github/workflows/release.yml", ".github/workflows/validate.yml"]
    names += sorted(os.path.basename(x) for x in glob.glob(os.path.join(root, "README*.md")))
    # docs/ 与 assets/ 全量随 sync-main 同步（旧清单完全不含资源）
    for sub in ("docs", "assets"):
        base = os.path.join(root, sub)
        for dirpath, _, fnames in os.walk(base):
            for fn in fnames:
                names.append(os.path.relpath(os.path.join(dirpath, fn), root).replace(os.sep, "/"))
    files = {}
    for n in sorted(set(names)):
        path = os.path.join(root, n)
        if not os.path.exists(path):
            sys.exit("sync-main 缺少文件: " + n)
        files[n] = open(path, "rb").read()
    commit_files("main", files, message)
    print("main 同步完成（%d 个文件，无新 tag / Release，稳定版不升级）" % len(files))

def publish_extension(version: str, path: str, title: str, notes: str) -> None:
    """已退役入口（总纲 §3.4）：生效后扩展版一律 extension-v / dist-v，
    由 extension/publish.py 与 dist/publish.py 各自发布；不再生成任何 edge-v tag。"""
    sys.exit("extension 子命令已退役：请用 extension/publish.py（extension-v<V>）"
             " 或 dist/publish.py（dist-v<V>）；总纲 §3.4 禁止新发 edge-v")



def publish_launcher(version: str, notes: str = "") -> None:
    """F1/Q/R：启动器独立发布链 —— launcher-v<L> tag 打 main HEAD，Release 0 附件。
    按 §4.3 不可变发布：建 draft → 0 附件 → PATCH publish；§9.1 正文无裸 @。
    只动 main 门面与 git 引用；两源分支、发行 tag、dist 一律不动（§12.2 双谱系）。"""
    if not VERSION_RE.match(version):
        raise SystemExit("启动器版本须为四段 X.Y.Z.N（L 谱系，见 docs/versioning.md）: " + version)
    tag = "launcher-v" + version
    check_tag_free(tag)
    head = api("GET", "/git/ref/heads/main")["object"]["sha"]
    body = ("启动器 %s：按版本规则由前序测试版序列收敛的 L 谱系正式版。\n\n"
            "- 启动器以 `@require` 引各自源分支整包，由脚本管理器按文件缓存并注入；"
            "无字符串求值、无自维护模块缓存、无逐块拉取\n"
            "- 两个启动器（稳定 / 先行）由 `@updateURL` 与 `@downloadURL` 分发，本 Release 0 个附件\n"
            "- 两源分支树与发行版真值不变，两条谱系互不触发；整包未注入时给出可见诊断\n"
            "- 订阅地址见仓库自述文件；从旧完整脚本降号迁移须手动重装一次\n\n%s"
            % (version, notes or "更新链：管理器按 `@version` 判更新。"))
    reject_bare_mentions(body)
    rel = api("POST", "/releases", {"tag_name": tag, "target_commitish": head,
                                    "name": "Ibili 启动器 " + version, "body": body,
                                    "draft": True, "prerelease": False})
    rid = rel["id"]
    print("%s: draft id=%s" % (tag, rid))
    try:
        st, pub = req("PATCH", "%s/repos/%s/releases/%d" % (API, REPO, rid),
                      {"draft": False, "make_latest": "false"})
        if st != 200:
            die(st, pub, "发布（draft → published）")
        print("launcher release: %s -> %s (assets 0, target main %s)" % (tag, rid, head[:12]))
    except SystemExit:
        req("DELETE", "%s/repos/%s/releases/%d" % (API, REPO, rid))
        print("已清理未发布的 draft")
        raise


def main() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ["preview", "stable", "extension"]:
        p = sub.add_parser(name)
        p.add_argument("--version", required=True,
                       help="X.Y.Z.N（N=0 正式 / N>0 下一位正式版的第 N 个测试版；见 docs/versioning.md）")
        p.add_argument("--file", required=True)
        p.add_argument("--title", default="功能与兼容更新")
        p.add_argument("--notes", default="")
    for name in ["source", "preview-source"]:
        p = sub.choices.get(name) or sub.add_parser(name)
        p.add_argument("--version", required=True)
        p.add_argument("--source-branch", default="stable-version-source" if name == "source" else "pre-version-source")
        p.add_argument("--notes", default="")
    pl = sub.add_parser("launcher")
    pl.add_argument("--version", required=True)
    pl.add_argument("--notes", default="")
    ps = sub.add_parser("sync-main")
    ps.add_argument("--root", default=".")
    ps.add_argument("--message", default=MSG)
    a = ap.parse_args()
    if a.cmd == "launcher":
        publish_launcher(a.version, a.notes)
    elif a.cmd == "source":
        publish_source(a.version, a.source_branch, a.notes)
    elif a.cmd == "preview-source":
        publish_preview_source(a.version, getattr(a, "source_branch", "pre-version-source"), a.notes)
    elif a.cmd == "preview":
        publish_preview(a.version, a.file, a.title, a.notes)
    elif a.cmd == "stable":
        publish_stable(a.version, a.file, a.title, a.notes)
    elif a.cmd == "sync-main":
        publish_sync_main(a.root, a.message)
    else:
        publish_extension(a.version, a.file, a.title, a.notes)
    return 0


if __name__ == "__main__":
    main()

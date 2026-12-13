#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ibili 仓库规范校验。本地与 CI 共用，退出码 0 = 合规。

用法：
    python3 scripts/validate-repo.py [--root .] [--check-preview]

护栏要点：
  * 版本 X.Y.Z.N（N=0 正式 / N>0 下一位正式版的第 N 个测试版；见 docs/versioning.md）
  * main 上的脚本必须 beta=0 且 @updateURL / @downloadURL 指向 main
  * preview 分支脚本必须指向 preview，分支树恰好为白名单 2 条
    （Ibili.user.js + docs/release-spec.md），且两分支规范逐字相同
  * 11 语 README 均含测试人员引导标记、两条订阅地址与反馈群号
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

REPO = "ElioXBlaze/Ibili"
STABLE = "https://raw.githubusercontent.com/%s/main/Ibili.user.js" % REPO
PREVIEW = "https://raw.githubusercontent.com/%s/preview/Ibili.user.js" % REPO
LANGUAGES = ["", ".en", ".zh-HK", ".zh-TW", ".ja", ".ko", ".es", ".th", ".vi", ".id", ".ru"]
READMES = ["README%s.md" % s for s in LANGUAGES]
VERSION_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$")
SPEC_PATH = "docs/release-spec.md"
PREVIEW_TREE = ["Ibili.user.js", SPEC_PATH]
# 开发者总纲必备锚点（docs/release-spec.md 权威内容防回退）
SPEC_MARKS = ["# Ibili 发布与仓库规范", "## 1 单一真值源", "## 2 版本号规则",
              "## 3 命名规则", "## 4 Releases 规则", "## 5 描述规则",
              "[先行版·测试]", "make_latest", "恰好 2 条", "不与版本号挂钩"]
TEST_MARK = "<!-- IB_TEST_CHANNEL -->"
OLD_TERMS = ["学习模式", "學習模式", "与学习无关", "與學習無關",
             "Study mode", "学習モード", "학습 모드", "学習と無関係"]
FORBIDDEN_DOCS = ["换核", "融合层", "美化层", "代码血统", "血统纯正", "单文件转译",
                  "BiliPad", "#bewly", "core swap", "merge layer", "lineage of code",
                  "transpilation", "edge-4.1.7"]
# 角色身世旧版措辞：防止 11 语介绍节被改回「精灵族本身」
IRIS_OLD_LORE = [
    "她是精灵。不是族群里被挑出来的某一支", "佢係精靈。唔係族入面被揀出嚟嗰一支",
    "她是精靈。不是族裡被挑出來的某一支", "She is an elf. Not a branch singled out",
    "彼女はエルフです。同族の中から選び出された一派ではなく",
    "그녀는 엘프입니다. 같은 종족 안에서 갈라져 나온 한 갈래가 아니라",
    "Es elfa. No una rama apartada de entre los suyos",
    "เธอเป็นเอลฟ์ ไม่ใช่สายย่อยที่ถูกแยกออกมาจากเผ่าเดียวกัน",
    "Cô là elf. Không phải một nhánh bị tách ra từ đồng tộc",
    "Ia adalah elf. Bukan cabang yang dipisahkan dari kaumnya sendiri",
    "Она эльфийка. Не ветвь, выделенная из своего народа",
]

errors: list[str] = []
notes: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def read(path: str) -> str:
    return io.open(path, encoding="utf-8", errors="ignore").read()


def check_study_mode_case(head: str) -> None:
    # 大小写变体也必须拦住（旧护栏只查小写 Study mode）
    if re.search(r"Study\s+Mode", head, re.IGNORECASE):
        fail("脚本头部残留 Study Mode（大小写不敏感）")

def version_parts(v: str):
    m = VERSION_RE.match(v or "")
    if not m:
        return None
    return int(m.group(4) or 0)


def check_root(root: str) -> None:
    zips = [f for f in os.listdir(root) if f.endswith(".zip")]
    if zips:
        fail("main 根目录不允许放置扩展包: %s" % zips)
    for name in ["Ibili.user.js", "LICENSE", "docs/versioning.md", "docs/privacy.md",
                 "docs/iris.md", "docs/copyright.md", "scripts/publish.py", "scripts/validate-repo.py",
                 ".github/workflows/release.yml", ".github/workflows/validate.yml",
                 SPEC_PATH]:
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
    check_study_mode_case(head)
    beta = version_parts(m.group(1) if m else None)
    if beta is None:
        fail("@version 不符合 X.Y.Z.N 规范: %s" % (m.group(1) if m else "缺失"))
    elif beta != 0:
        fail("main 只放正式版（末位 0），当前是测试版 N=%d" % beta)
    if head.count("// @description") != 12:
        fail("@description 应为 1 条默认 + 11 语，实际 %d 条" % head.count("// @description"))
    for key, want in [("// @updateURL", STABLE), ("// @downloadURL", STABLE)]:
        mm = re.search(re.escape(key) + r"\s+(\S+)", head)
        if not mm:
            fail("main 脚本缺少 %s（两条通道靠各自地址分开更新）" % key)
        elif mm.group(1) != want:
            fail("main 脚本 %s 指向 %s，应为 %s" % (key, mm.group(1), want))
    # 术语护栏只对 4.1.8.2 起的新版脚本强制；更早的历史脚本只读保留。
    mv = re.search(r"// @version\s+(\S+)", head)
    if mv:
        try: parts = tuple(int(x) for x in mv.group(1).split("."))
        except Exception: parts = (0,)
        if parts >= (4, 1, 8, 2):
            for w in OLD_TERMS:
                if w in s:
                    fail("脚本内仍有旧称（应统一为专注模式）: %s" % w)
    # 前缀拆开写，避免本文件自身被误判为含有凭据
    for k in ["qun.qq.com", "github" + "_pat_"]:
        if k in s:
            fail("脚本内含明令禁止的字串: %s" % k)


def check_docs(root: str) -> None:
    # 说明性文字不再读取当前版本号；规则与版本真值分别见 docs/versioning.md / @version
    for f in READMES:
        p = os.path.join(root, f)
        if not os.path.exists(p):
            continue
        s = read(p)
        if "4.1.7" in "\n".join(s.split("\n")[:20]):
            fail("%s 头部残留旧版本号 4.1.7" % f)
        if STABLE not in s:
            fail("%s 缺少稳定版订阅地址" % f)
        if PREVIEW not in s:
            fail("%s 缺少先行版订阅地址" % f)
        if TEST_MARK not in s:
            fail("%s 缺少测试人员引导段落（%s）" % (f, TEST_MARK))
        if "1134860332" not in s:
            fail("%s 缺少反馈 QQ 群号" % f)
        # 说明性文字不再挂钩版本号：当前正式版以脚本 @version / Releases 为准。
        # 测试引导只需指向唯一权威规则文档，避免发新版时漏改某一语 README。
        if "docs/versioning.md" not in s:
            fail("%s 测试引导未引用版本规则文档 docs/versioning.md" % f)
        for w in OLD_TERMS:
            if w in s:
                fail("%s 含旧称: %s" % (f, w))
        links = len(re.findall(r"README(?:\.[\w-]+)?\.md", s))
        if links < 10:
            fail("%s 语言互链不足 10 条（实际 %d）" % (f, links))
        for w in FORBIDDEN_DOCS:
            if w in s:
                fail("%s 含不规范措辞: %s" % (f, w))
        intro = "\n".join(s.split("\n")[:32])
        for w in IRIS_OLD_LORE:
            if w in intro:
                fail("%s 介绍节仍是旧身世（应同步 Iris 仓库龙×精灵混血设定）: %s" % (f, w[:24]))
    # 角色资产必须始终指向唯一权属仓库，防止镜像副本被误读成 Ibili 自有资产
    iris_url = "https://github.com/ElioXBlaze/Iris-Aierlisi"
    for f in READMES + ["docs/copyright.md", "docs/iris.md", "LICENSE",
                        "docs/attribution.md"]:
        p = os.path.join(root, f)
        if os.path.exists(p) and iris_url not in read(p):
            fail("%s 未引用 Iris 权属仓库（角色资产与 Ibili 必须绑定）" % f)
    for f in ["docs/privacy.md"]:
        p = os.path.join(root, f)
        if os.path.exists(p):
            s = read(p)
            for w in FORBIDDEN_DOCS:
                if w in s:
                    fail("%s 含不规范措辞: %s" % (f, w))
    # 版本规则文档自身防回退：末位非 0 必须归给「下一个正式版」
    vp = os.path.join(root, "docs/versioning.md")
    if os.path.exists(vp):
        v = read(vp)
        if "X.Y.(Z+1).0" not in v or "下一个正式版" not in v:
            fail("docs/versioning.md 不含现行规则（末位非 0 归给下一个正式版）")
        if "beta1 of X.Y.Z" in v or "X.Y.Z 的 beta1" in v:
            fail("docs/versioning.md 残留旧规则表述")


def check_release_spec(root: str) -> None:
    """开发者总纲：必须存在、章节齐备、且不与当前版本号挂钩。"""
    p = os.path.join(root, SPEC_PATH)
    if not os.path.exists(p):
        fail("缺少开发者总纲: " + SPEC_PATH)
        return
    s = read(p)
    for m in SPEC_MARKS:
        if m not in s:
            fail("%s 缺少章节/锚点: %s" % (SPEC_PATH, m))
    if re.search(r"当前正式版\s+\d+\.\d+", s):
        fail("%s 说明性文字挂钩了当前版本号" % SPEC_PATH)


def check_preview_branch(repo: str) -> None:
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        notes.append("未设置 GH_TOKEN，跳过 preview 分支远端校验")
        return
    hdr = {"Authorization": "Bearer " + token,
           "Accept": "application/vnd.github+json", "User-Agent": "Ibili-validate"}
    # 必须 recursive：非 recursive 时 docs/ 只显示为一条 tree 条目，会漏掉规范镜像
    url = "https://api.github.com/repos/%s/git/trees/preview?recursive=1" % repo
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=hdr), timeout=30) as resp:
            tree = json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        fail("preview 分支读取失败: HTTP %s" % e.code)
        return
    paths = [x["path"] for x in tree.get("tree", []) if x["type"] == "blob"]
    if sorted(paths) != sorted(PREVIEW_TREE):
        fail("preview 分支树应为白名单 %s，实际: %s" % (PREVIEW_TREE, paths))
        return
    # 规范镜像：两分支 docs/release-spec.md 的 git blob sha 必须完全相同
    try:
        u2 = "https://api.github.com/repos/%s/git/trees/main?recursive=1" % repo
        with urllib.request.urlopen(urllib.request.Request(u2, headers=hdr), timeout=30) as r2:
            mt = json.loads(r2.read().decode())
        main_spec = [x["sha"] for x in mt.get("tree", [])
                    if x["path"] == SPEC_PATH and x["type"] == "blob"]
        prev_spec = [x["sha"] for x in tree.get("tree", [])
                    if x["path"] == SPEC_PATH and x["type"] == "blob"]
        if len(main_spec) != 1 or len(prev_spec) != 1 or main_spec[0] != prev_spec[0]:
            fail("两分支 %s 必须逐字相同（blob sha: main=%s preview=%s）"
                 % (SPEC_PATH, main_spec, prev_spec))
    except urllib.error.HTTPError as e:
        fail("规范镜像比对失败: HTTP %s" % e.code)
        return
    raw = "https://raw.githubusercontent.com/%s/preview/Ibili.user.js" % repo
    try:
        with urllib.request.urlopen(urllib.request.Request(raw, headers=hdr), timeout=60) as resp:
            head = resp.read(500000).decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        fail("preview 脚本读取失败: HTTP %s" % e.code)
        return
    mv = re.search(r"// @version\s+(\S+)", head)
    beta = version_parts(mv.group(1) if mv else None)
    if beta is None:
        fail("preview 脚本 @version 不合规: %s" % (mv.group(1) if mv else "缺失"))
    for key, want in [("// @updateURL", PREVIEW), ("// @downloadURL", PREVIEW)]:
        mm = re.search(re.escape(key) + r"\s+(\S+)", head)
        if not mm or mm.group(1) != want:
            fail("preview 脚本 %s 未指向 preview 分支" % key)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument("--repo", default=REPO)
    ap.add_argument("--check-preview", action="store_true")
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    check_root(root)
    check_script(root)
    check_docs(root)
    check_release_spec(root)
    if a.check_preview:
        check_preview_branch(a.repo)
    for n in notes:
        print("[skip] " + n)
    if errors:
        for e in errors:
            print("[FAIL] " + e)
        print("\n校验失败：%d 项" % len(errors))
        return 1
    print("校验通过：版本规则、开发者总纲、双通道更新地址、11 语测试引导、目录结构全部合规")
    return 0


if __name__ == "__main__":
    sys.exit(main())

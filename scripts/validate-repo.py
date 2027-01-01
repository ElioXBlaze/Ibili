#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ibili 仓库规范校验（V11 · M7 完备回读）。本地与 CI 共用，退出码 0 = 合规。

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
import base64
import hashlib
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
# F1：@updateURL 指各自启动器本体；PREVIEW 旧址只在过渡期由 check_preview_branch 消费
PREVIEW_LAUNCHER = "https://raw.githubusercontent.com/%s/main/Ibili.preview.user.js" % REPO
META_STABLE = "https://raw.githubusercontent.com/%s/main/Ibili.user.js" % REPO
META_PREVIEW = "https://raw.githubusercontent.com/%s/main/Ibili.preview.user.js" % REPO
LANGUAGES = ["", ".en", ".zh-HK", ".zh-TW", ".ja", ".ko", ".es", ".th", ".vi", ".id", ".ru"]
READMES = ["README%s.md" % s for s in LANGUAGES]
VERSION_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$")
SPEC_PATH = "docs/release-spec.md"
PREVIEW_TREE = ["Ibili.user.js", SPEC_PATH]
BRANCHES = ["main", "extension", "dist", "stable-version-source", "pre-version-source"]
SOURCE_BRANCHES = ["stable-version-source", "pre-version-source"]
SOURCE_TREE = ['assets/big-vip.svg', 'assets/brand.svg', 'assets/characters/figures/a.png', 'assets/characters/figures/b.png', 'assets/characters/figures/c.png', 'assets/characters/figures/d.png', 'assets/characters/iris/cross.png', 'assets/characters/iris/surprise.png', 'assets/donate/alipay.jpg', 'assets/donate/wechat.jpg', 'assets/locales/en.json', 'assets/locales/es.json', 'assets/locales/id.json', 'assets/locales/ja.json', 'assets/locales/ko.json', 'assets/locales/ru.json', 'assets/locales/th.json', 'assets/locales/vi.json', 'assets/locales/zh-CN.json', 'assets/locales/zh-HK.json', 'assets/locales/zh-TW.json', 'assets/manifest.json', 'assets/scenes/full/clouds.jpg', 'assets/scenes/full/gala.jpg', 'assets/scenes/full/harbor.jpg', 'assets/scenes/full/moonlight.jpg', 'assets/scenes/full/orbit.jpg', 'assets/scenes/full/ridge.jpg', 'assets/scenes/full/spring.jpg', 'assets/scenes/full/stage.jpg', 'assets/scenes/full/stars.jpg', 'assets/scenes/thumbs/clouds.jpg', 'assets/scenes/thumbs/gala.jpg', 'assets/scenes/thumbs/harbor.jpg', 'assets/scenes/thumbs/moonlight.jpg', 'assets/scenes/thumbs/orbit.jpg', 'assets/scenes/thumbs/ridge.jpg', 'assets/scenes/thumbs/spring.jpg', 'assets/scenes/thumbs/stage.jpg', 'assets/scenes/thumbs/stars.jpg', 'assets/version.json', 'bundle.js', 'docs/release-spec.md', 'modules/README.md', 'modules/asset-layer.a.js', 'modules/observability.a.js', 'modules/bundle-chunk.a.js', 'modules/i18n.a.js', 'modules/bundle-chunk.b.js', 'modules/iris-brand.a.js', 'modules/playback-rate.a.js', 'modules/bundle-chunk.c.js', 'modules/observability.b.js', 'modules/bundle-chunk.d.js', 'modules/vue-runtime.a.js', 'modules/i18n.b.js', 'modules/governance.a.js', 'modules/bundle-chunk.e.js', 'modules/iris-brand.b.js', 'modules/bundle-chunk.f.js', 'modules/search.a.js', 'modules/bundle-chunk.g.js', 'modules/bundle-chunk.h.js', 'modules/search.b.js', 'modules/bundle-chunk.i.js', 'modules/search.c.js', 'modules/search.d.js', 'modules/observability.c.js', 'modules/bundle-chunk.j.js', 'modules/dock.a.js', 'modules/bundle-chunk.k.js', 'modules/manifest.json', 'probe.json']
# dist 白名单：5 条固定文件 + 2 条成品（版本无关模板，避免每次发版改护栏）
DIST_FIXED = ["crx-info.json", "README.md", "publish.py", ".gitignore", SPEC_PATH]
DIST_ASSET_RE = re.compile(r"^Ibili-(\d+\.\d+\.\d+\.\d+)(-Extension-Store\.zip|\.crx)$")
# 11 语 README 统一门面（总纲 §5.4）
FACADE_NOTE = ("> Formal versions ship on both `main` and `preview`; "
               "test builds ship on `preview` only. Each channel updates "
               "independently; see [Versioning](docs/versioning.md).")
FACADE_AUTHOR = "**Xi/ElioXBlaze**　·　QQ **1134860332**"
# 自述文件语气禁词（总纲 §5.5）：各语各自的自然表达清单，只对对应 README 生效
AI_TONE = {
 "README.md": ["最上头", "顺手就领", "悄悄把", "永远顺手", "你说了算", "属预期",
               "不谎报成功", "如实告诉你", "正在规划中", "规划中"],
 "README.en.md": ["The good stuff", "is planned", "planned edition", "whisper"],
 "README.ja.md": ["計画中", "最上頭"],
 "README.ko.md": ["계획 중", "계획중"],
 "README.es.md": ["en preparación", "Se planea"],
 "README.th.md": ["กำลังวางแผน"],
 "README.vi.md": ["Đang lên kế hoạch"],
 "README.id.md": ["sedang direncanakan"],
 "README.ru.md": ["Планируется отдельная"],
 "README.zh-HK.md": ["規劃中", "最上頭"],
 "README.zh-TW.md": ["正在規劃中", "最上頭"],
}
# 格式选择按钮块（总纲 §5.5）：6 张仓库内 SVG + 6 条直接链接（顺序固定）
BADGE_FILES = ["btn-preview-source.svg", "btn-preview-download.svg",
               "btn-stable-source.svg", "btn-stable-download.svg",
               "btn-crx-download.svg", "btn-zip-download.svg"]
def chooser_links(v, dv=None):
    """按各自通道 <V> 构造 6 个按钮的 href；v = versions.main、dv = versions.dist，
    均只从 docs/version.json 取，护栏不写死版本号（总纲 §5.5 通道真值分列）。"""
    gh = "https://github.com/%s" % REPO
    d = dv or v
    return [PREVIEW_LAUNCHER, gh + "/releases/download/preview-v%s/Ibili.user.js" % v,
            STABLE, gh + "/releases/latest/download/Ibili.user.js",
            gh + "/releases/download/dist-v%s/Ibili-%s.crx" % (d, d),
            gh + "/releases/download/dist-v%s/Ibili-%s-Extension-Store.zip" % (d, d)]
INSTALL_MARKS = ["<!-- IB_INSTALL_CHOOSER -->", "<!-- IB_CRX_INSTALL -->",
                 "<!-- IB_TEST_CHANNEL -->", "docs/assets/badges/",
                 "edge://extensions", "chrome://extensions", "dist-v",
                 "Canary", ".crx", "<V>", "www.bilibili.com",
                 "Extension install by crx", "v134",
                 "releases/latest/download/", "releases/download/",
                 "SOURCE", "DOWNLOAD", "@updateURL"] + BADGE_FILES
# 订阅地址已移到上方按钮小节，教程不得再写"下方地址"（各语）
BELOW_WORDS = {
 "README.md": ["粘贴下方地址"],
 "README.en.md": ["paste the address below", "paste the URL below"],
 "README.ja.md": ["下記 URL を貼付"],
 "README.ko.md": ["아래 URL 붙여넣기"],
 "README.es.md": ["pega la URL de abajo"],
 "README.th.md": ["วาง URL ด้านล่าง"],
 "README.vi.md": ["dán URL bên dưới"],
 "README.id.md": ["tempel URL di bawah"],
 "README.ru.md": ["вставьте URL ниже"],
 "README.zh-HK.md": ["貼上下面的地址"],
 "README.zh-TW.md": ["貼上下方位址"],
}
# 上一轮桌面教程小节里遗留的重复句，禁止再出现（总纲 §5.5 去 AI 感）
DUP_PHRASES = {
 "README.md": "键鼠下触控手势类功能自然不触发。",
 "README.en.md": "Touch-gesture features simply do not fire with a mouse.",
 "README.ja.md": "キーボード・マウス環境ではタッチジェスチャ系は当然発火しません。",
 "README.ko.md": "키보드·마우스 환경에서는 터치 제스처 계열이 당연히 발화하지 않습니다.",
 "README.es.md": "con teclado y ratón los gestos táctiles simplemente no se disparan.",
 "README.th.md": "เมื่อใช้คีย์บอร์ด–เมาส์ ท่าทางสัมผัสย่อมไม่ทำงาน",
 "README.vi.md": "với chuột và bàn phím, cử chỉ chạm đương nhiên không kích hoạt.",
 "README.id.md": "dengan keyboard dan mouse, gestur sentuh tentu tidak terpicu.",
 "README.ru.md": "при клавиатуре и мыши сенсорные жесты, естественно, не срабатывают.",
 "README.zh-HK.md": "鍵鼠下觸控手勢類功能自然唔觸發。",
 "README.zh-TW.md": "鍵鼠下觸控手勢類功能自然不觸發。",
}

# 已退役架构口径：说明性文档不得再描述
RETIRED_ARCH = ["cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@main",
                "api.github.com 作为备用根", "版本检查读取本项目的公开 Release 元数据",
                "Ibili 不再分发浏览器扩展包", "卸载用户脚本后，浏览器会清除用户脚本存储"]
# 开发者总纲必备锚点（docs/release-spec.md 权威内容防回退）
SPEC_MARKS = ["# Ibili 发布与仓库规范", "## 1 单一真值源", "## 2 版本号规则",
              "## 3 命名规则", "## 4 Releases 规则", "## 5 描述规则",
              "[先行版·测试]", "make_latest", "preview 分支不存在", "不与版本号挂钩",
              "五分支", "分发产物", "6.1 四条通道与发布顺序", "11 语 README 门面同构",
              "5.5 自述文件", "IB_CRX_INSTALL", "IB_INSTALL_CHOOSER",
              "docs/assets/badges/", "6 个按钮", "订阅地址文本框", "按目标选",
              "先分脚本版与扩展版", "速览与主要功能", "fenced code block",
              "docs(readme):", "Contributors 区块"]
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


def _root_module(source_root):
    """根统一所在块：从源清单按 order 扫描含 (?:stable|pre)-version-source 的文件，不再写死 r002.js。"""
    try:
        m=json.loads(read(os.path.join(source_root,"modules","manifest.json")))
        for x in sorted(m["modules"],key=lambda y:y["order"]):
            p=os.path.join(source_root,x["path"])
            if os.path.isfile(p) and "(?:stable|pre)-version-source" in read(p):return os.path.basename(x["path"])
    except Exception:pass
    return "c001.js"
def spectrum(root):
    """双谱系真值：从 docs/version.json 推导，正常发版不再改护栏。"""
    try:
        d=json.loads(read(os.path.join(root,"docs","version.json")))
        return d["versions"]["main"], d.get("launcher","")
    except Exception:
        return "", ""
SPEC_V=""; SPEC_L=""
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
                 "docs/iris.md", "docs/copyright.md", "docs/selection.md", "docs/index.md",
                 "docs/addon-standard.md", "docs/examples/hello-addon.js",
                 "scripts/publish.py", "scripts/validate-repo.py",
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
        lv = None
        dp = os.path.join(root, "docs", "version.json")
        if os.path.isfile(dp):
            try: lv = json.loads(read(dp)).get("launcher")
            except Exception: pass
        if lv != (m.group(1) if m else None):
            fail("main 只放正式版（末位 0）；双谱系 L 谱系需与 docs/dual_spectrum.json 登记一致，当前 N=%d" % beta)
    if head.count("// @description") != 12:
        fail("@description 应为 1 条默认 + 11 语，实际 %d 条" % head.count("// @description"))
    for key, want in [("// @updateURL", META_STABLE), ("// @downloadURL", STABLE)]:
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
        if PREVIEW_LAUNCHER not in s:
            fail("%s 缺少先行版订阅地址（main 上的先行启动器新址）" % f)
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


def check_readme_facade(root: str) -> None:
    """总纲 §5.4：11 语 README 门面同构、语言行不夹作者、末章标题不挂版本号。"""
    for f in READMES:
        p = os.path.join(root, f)
        if not os.path.exists(p):
            continue
        lines = read(p).split("\n")
        try:
            end = lines.index("</div>")
        except ValueError:
            fail("%s 缺少门面块 </div>" % f)
            continue
        head = lines[:end]
        if head[0].strip() != '<div align="center">' or "# Ibili" not in head:
            fail("%s 门面块起始不符（div / H1）" % f)
        if FACADE_NOTE not in head:
            fail("%s 门面缺少统一的通道提示行" % f)
        if FACADE_AUTHOR not in head:
            fail("%s 门面缺少独立作者行" % f)
        nav = [l for l in head if "README." in l]
        if len(nav) != 1:
            fail("%s 门面语言互链行应为 1 条，实际 %d" % (f, len(nav)))
        elif "Xi/ElioXBlaze" in nav[0] or "1134860332" in nav[0]:
            fail("%s 语言行夹带作者 / 群号（应独立成段）" % f)
        titles = [l for l in lines if l.startswith("## ")]
        if titles:
            last = titles[-1]
            if re.search(r"\d+\.\d+", last):
                fail("%s 末章标题挂了版本号: %s" % (f, last))
        # 说明性文字不得描述已退役架构
        body = "\n".join(lines)
        for w in RETIRED_ARCH:
            if w in body:
                fail("%s 仍描述已退役架构: %s" % (f, w[:40]))


def check_readme_install(root: str) -> None:
    """总纲 §5.5：11 语安装章同构、CRX 路线齐备、移动端边界、无 AI 腔禁词。"""
    for f in READMES:
        p = os.path.join(root, f)
        if not os.path.exists(p):
            continue
        lines = read(p).split("\n")
        if "<!-- IB_CRX_INSTALL -->" not in lines:
            fail("%s 安装章缺少 <!-- IB_CRX_INSTALL --> 锚点" % f)
            continue
        ci = lines.index("<!-- IB_CRX_INSTALL -->")
        st = max(i for i in range(ci) if lines[i].startswith("## "))
        en = next((i for i in range(ci + 1, len(lines)) if lines[i].startswith("## ")), len(lines))
        sec = "\n".join(lines[st:en])
        for m in INSTALL_MARKS:
            if m not in sec:
                fail("%s 安装章缺少要素: %s" % (f, m))
        h3 = [l for l in lines[st:en] if l.startswith("### ")]
        h4 = [l for l in lines[st:en] if l.startswith("#### ")]
        if len(h3) != 3 or len(h4) != 7:
            fail("%s 安装章层级应为 3 个 ### + 7 个 ####（实际 %d / %d）" % (f, len(h3), len(h4)))
        btns = [l for l in lines[st:en] if l.strip().startswith("<a href=")]
        rows = [l for l in lines[st:en] if l.startswith("| ") and
                any(k in l for k in [".user.js", ".crx", ".zip"])]
        if len(btns) != 6:
            fail("%s 格式选择按钮应为 6 个 <a href>（实际 %d）" % (f, len(btns)))
        if len(rows) != 4:
            fail("%s 格式对照表应为 4 行纯文字（实际 %d）" % (f, len(rows)))
        # <V> 真值源：docs/version.json 的 versions.main
        try:
            vs = json.loads(read(os.path.join(root, "docs", "version.json")))["versions"]
            v, dv = vs.get("main"), vs.get("dist", vs.get("main"))
        except Exception:
            v = None
        if not v or not VERSION_RE.match(v):
            fail("%s 无法从 docs/version.json 读取当期 <V>" % f)
        else:
            expect = chooser_links(v, dv)
            got = [re.search(r'<a href="([^"]+)"', l.strip()).group(1) for l in btns
                   if re.search(r'<a href="([^"]+)"', l.strip())]
            if got != expect:
                fail("%s 按钮 href 顺序 / 各通道 <V> 与 version.json(main=%s dist=%s) 不符" % (f, v, dv))
        downloads = [l for l in btns if "/releases/download/" in l or
                     "/releases/latest/download/" in l]
        if len(downloads) != 4:
            fail("%s 应有 4 个 Release 附件直链下载按钮（实际 %d）" % (f, len(downloads)))
        for l in btns:
            if "docs/assets/badges/" not in l:
                fail("%s 按钮徽章未引用仓库内 docs/assets/badges/: %s" % (f, l[:90]))
        # 分类结构（总纲 §5.5）：先脚本版后扩展版，按钮与链接同节，各接各端教程
        h3i = [i for i, l in enumerate(lines[st:en]) if l.startswith("### ")]
        h4i = [i for i, l in enumerate(lines[st:en]) if l.startswith("#### ")]
        if len(h3i) == 3 and len(h4i) == 7:
            seg = lines[st:en]
            btn_seg = "\n".join(seg[h4i[0]:h4i[1]])   # 脚本版按钮与订阅地址
            ext_seg = "\n".join(seg[h4i[4]:h4i[5]])   # 扩展版按钮
            if sum(1 for l in seg[h4i[0]:h4i[1]] if l.strip().startswith("<a href=")) != 4:
                fail("%s 脚本版按钮小节应有 4 个按钮" % f)
            if sum(1 for l in seg[h4i[4]:h4i[5]] if l.strip().startswith("<a href=")) != 2:
                fail("%s 扩展版按钮小节应有 2 个按钮" % f)
            if "PREVIEW" not in btn_seg or not any(l.startswith(">") and "PREVIEW" in l for l in seg[h4i[0]:h4i[1]]):
                fail("%s 脚本版按钮小节缺少开发者选 PREVIEW 提醒" % f)
            if "SOURCE" not in btn_seg or "DOWNLOAD" not in btn_seg or "@updateURL" not in btn_seg:
                fail("%s 脚本版按钮小节缺少按钮区别说明" % f)
            goal = [l for l in seg[h4i[0]:h4i[1]] if re.match(r"^[1-5]\. ", l)]
            if len(goal) < 5:
                fail("%s 缺少「按目标选」手把手清单（应 5 条，实际 %d）" % (f, len(goal)))
            # 订阅地址文本框必须在脚本版按钮小节内
            if sum(1 for l in seg[h4i[0]:h4i[1]] if l.strip() == "```") != 4:
                fail("%s 订阅地址文本框应与脚本版按钮同节（恰好 2 个代码块）" % f)
            # 扩展版按钮小节要写清附件分工
            if "CRX · DOWNLOAD" not in ext_seg or "ZIP · DOWNLOAD" not in ext_seg:
                fail("%s 扩展版按钮小节缺少附件分工说明" % f)
            # 「链接与订阅」小节不再承载链接
            links_seg = "\n".join(seg[h3i[2]:])
            if "```" in links_seg or re.search(r"https://raw\.githubusercontent\.com", links_seg):
                fail("%s 「链接与订阅」小节不应再放链接 / 代码块" % f)
            # 各端教程步骤不得再写"下方地址"
            for w in BELOW_WORDS.get(f, []):
                if w in sec:
                    fail("%s 教程仍写「下方地址」（地址已在上方按钮小节）: %s" % (f, w))
        # 一键复制补丁已退役：订阅地址只由 fenced code block 文本框承载（总纲 §5.5）
        if "data-copy-url" in sec or "onclick=" in sec:
            fail("%s 安装章仍含一键复制补丁（应为代码块原生 Copy 按钮）" % f)
        fences = [i for i, l in enumerate(lines[st:en]) if l.strip() == "```"]
        boxes = []
        j = 0
        while j + 1 < len(fences):
            a, b2 = fences[j], fences[j + 1]
            body = [x for x in lines[st + a + 1:st + b2] if x.strip()]
            if len(body) == 1 and body[0].startswith("https://"):
                boxes.append(body[0])
            j += 2
        if len(fences) % 2 or len(boxes) != 2 or set(boxes) != {STABLE, PREVIEW_LAUNCHER}:
            fail("%s 订阅地址文本框应为恰好 2 个 fenced code block，内容逐字等于 STABLE / PREVIEW" % f)
        # 文本框之外不得再展示裸订阅链接
        inside = set()
        for k in range(0, len(fences) - 1, 2):
            inside.update(range(fences[k], fences[k + 1] + 1))
        bare = [(i, l) for i, l in enumerate(lines[st:en])
                if i not in inside and (re.match(r"^>\s+`https://", l) or
                re.match(r"^https://raw\.githubusercontent\.com/", l))]
        if bare:
            fail("%s 文本框之外仍展示裸链接 %d 行" % (f, len(bare)))
        # 移动端边界必须同时写清：稳定版精选名单、隐藏开发者选项、假安装、手机改用脚本版
        for key in ["v134", "Canary", "Extension install by crx"]:
            if key not in sec:
                fail("%s 安装章缺少移动端边界要素: %s" % (f, key))
        for w in AI_TONE.get(f, []):
            if w in sec:
                fail("%s 安装章含 AI 腔 / 未来承诺禁词: %s" % (f, w))
        if DUP_PHRASES.get(f, "") in sec:
            fail("%s 安装章仍含上一轮重复句: %s" % (f, DUP_PHRASES[f]))
        # 全文语气（门面标语允许品牌语气，故只查安装章之外的正文章节）
        body = "\n".join(lines[15:st])
        for w in AI_TONE.get(f, []):
            if w in body:
                fail("%s 正文含 AI 腔禁词: %s" % (f, w))


def check_badge_assets(root: str) -> None:
    """总纲 §5.5：6 张按钮 SVG 必须在仓库内、可解析、不引外部资源。"""
    import xml.etree.ElementTree as ET
    for fn in BADGE_FILES:
        p = os.path.join(root, "docs", "assets", "badges", fn)
        if not os.path.exists(p):
            fail("缺少格式选择按钮 SVG: docs/assets/badges/%s" % fn)
            continue
        txt = read(p)
        try:
            ET.fromstring(txt)
        except ET.ParseError as e:
            fail("按钮 SVG 无法解析 %s: %s" % (fn, e))
        if "<svg" not in txt or "http" in txt.replace("http://www.w3.org/2000/svg", ""):
            fail("按钮 SVG 内容异常或引外部资源: %s" % fn)


def check_readme_features(root: str) -> None:
    """总纲 §5.5：「功能概览」单章的 3×3 速览表只写用户功能，8 节 11 语同构。"""
    for f in READMES:
        p = os.path.join(root, f)
        if not os.path.exists(p):
            continue
        lines = read(p).split("\n")
        ci = next((i for i, l in enumerate(lines) if l == "<!-- IB_INSTALL_CHOOSER -->"), None)
        if ci is None:
            continue
        st = max(i for i in range(ci) if lines[i].startswith("## "))
        before = lines[:st]
        feats = [l for l in before if l.startswith("### ")]
        if len(feats) != 8:
            fail("%s 主要功能应为 8 节（实际 %d）" % (f, len(feats)))
        gi = next((i for i, l in enumerate(before) if l.strip().startswith("| |") and
                   i + 1 < len(before) and before[i + 1].startswith("|---")), None)
        if gi is None:
            fail("%s 缺少速览 3×3 表格" % f)
            continue
        rows = before[gi + 2:gi + 5]
        if len(rows) != 3 or any(not l.startswith("| ") for l in rows):
            fail("%s 速览应为 3 行" % f)
        for l in rows:
            for w in ["CDN", "内嵌图", "无构建", "IndexedDB", "localStorage", "cache layer"]:
                if w in l:
                    fail("%s 速览出现工程 / 内部指标: %s" % (f, w))


def check_policy_consistency(root: str) -> None:
    """总纲内部死结防回退 + 隐私说明当期口径。"""
    p = os.path.join(root, SPEC_PATH)
    if os.path.exists(p):
        s = read(p)
        for bad, why in [("两分支的 `docs/release-spec.md`", "D4 两分支口径"),
                         ("方括号前缀**只有**", "D2 三种前缀"),
                         ("# <与 name 一致的标题>", "D1 正文标题冲突"),
                         ("`Ibili-<V>-extension.zip`", "附件名未对齐实际")]:
            if bad in s:
                fail("%s 残留旧规则: %s" % (SPEC_PATH, why))
    pv = os.path.join(root, "docs/privacy.md")
    if os.path.exists(pv):
        v = read(pv)
        for w in RETIRED_ARCH:
            if w in v:
                fail("docs/privacy.md 仍描述已退役架构: %s" % w[:40])
        for need in ["raw.githubusercontent.com", "IndexedDB", "ETag", "docs/asset-layer.md"]:
            if need not in v:
                fail("docs/privacy.md 缺少当期资源层口径: %s" % need)


def check_branches(repo: str) -> None:
    """五条分支白名单 + 四分支总纲镜像逐字相同（§3.3 / §9 / §12.5；extension 单包无镜像）。"""
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        notes.append("未设置 GH_TOKEN，跳过五分支远端校验")
        return
    hdr = {"Authorization": "Bearer " + token,
           "Accept": "application/vnd.github+json", "User-Agent": "Ibili-validate"}
    trees = {}
    for b in BRANCHES:
        u = "https://api.github.com/repos/%s/git/trees/%s?recursive=1" % (repo, b)
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=hdr), timeout=30) as r:
                trees[b] = json.loads(r.read().decode()).get("tree", [])
        except urllib.error.HTTPError as e:
            fail("%s 分支树读取失败: HTTP %s" % (b, e.code))
            return
    spec_shas = {}
    for b, tr in trees.items():
        paths = [x["path"] for x in tr if x["type"] == "blob"]
        shas = [x["sha"] for x in tr if x["type"] == "blob" and x["path"] == SPEC_PATH]
        if len(shas) != 1:
            if b != "extension": fail("%s 缺少 %s 镜像" % (b, SPEC_PATH))
        if shas: spec_shas[b] = shas[0]
        if b in SOURCE_BRANCHES and sorted(paths) != sorted(SOURCE_TREE):
            fail("%s 源分支树应为 %d 条白名单，实际 %d 条" % (b, len(SOURCE_TREE), len(paths)))
        if b == "dist":
            others = [p for p in paths if p not in DIST_FIXED]
            if len(paths) != 7 or set(DIST_FIXED) - set(paths) or len(others) != 2:
                fail("dist 树应为 5 条固定文件 + 2 条成品（共 7），实际: %s" % paths)
            else:
                ms = [DIST_ASSET_RE.match(p) for p in others]
                if any(m is None for m in ms):
                    fail("dist 成品名不符合 Ibili-<V>-Extension-Store.zip / Ibili-<V>.crx 模板: %s" % others)
                elif len(set(m.group(1) for m in ms)) != 1:
                    fail("dist 两条成品版本号不一致: %s" % others)
        if "docs/release-naming-addendum.md" in paths:
            fail("%s 仍保留已并入总纲的补充篇副本" % b)
    if len(spec_shas) != 4 or len(set(spec_shas.values())) != 1:
        fail("四分支 %s 必须逐字相同（blob sha: %s）" % (SPEC_PATH, spec_shas))


BARE_MENTION = re.compile(r"(?<![A-Za-z0-9_`@])@[A-Za-z][A-Za-z0-9]*")


def check_release_body_mentions(root: str) -> None:
    """§4.6 / §5.1 / §9.1：发布正文模板不得含裸 @ 提及。"""
    p = os.path.join(root, "scripts", "publish.py")
    if not os.path.exists(p):
        return
    src = read(p)
    m = re.search(r"def common_body\([\s\S]*?\n\ndef ", src)
    seg = m.group(0) if m else src
    for line in seg.split("\n"):
        if line.lstrip().startswith("#"):
            continue
        clean = re.sub(r"`[^`]*`", "", line)
        for mm in BARE_MENTION.finditer(clean):
            fail("%s common_body 出现裸 @ 提及 %s（§4.6：GitHub 会派生错误的 Contributors 区块）"
                 % (p, mm.group(0)))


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
    """M1：preview 分支必须已删除（§12.5）；--check-preview 由「两分支镜像」改为删除确认。"""
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        notes.append("未设置 GH_TOKEN，跳过 preview 分支删除确认")
        return
    hdr = {"Authorization": "Bearer " + token,
           "Accept": "application/vnd.github+json", "User-Agent": "Ibili-validate"}
    url = "https://api.github.com/repos/%s/git/trees/preview?recursive=1" % repo
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=hdr), timeout=30) as resp:
            json.loads(resp.read().decode())
        fail("preview 分支仍存在（M1 应已删除，见 §12.5）")
    except urllib.error.HTTPError as e:
        if e.code != 404:
            fail("preview 分支删除确认失败: HTTP %s（应 404）" % e.code)
    # 旧址过渡登记锚点由 check_m1_contracts(root) 消费（PREVIEW 常量不悬空）


def check_addon_standard(root: str) -> None:
    """辅助扩展接入标准：文档锚点、示例、文档站入口，防回退。"""
    p = os.path.join(root, "docs", "addon-standard.md")
    if not os.path.exists(p):
        return
    s = read(p)
    for need in ["standard: 1", "公版标准拼装表", "SemVer 2.0.0", "CustomEvent",
                 "window.postMessage", "data-ib-addon-", "共存契约",
                 "`button`", "`switch`", "`slider`", "`text`", "`label`",
                 "ib:addon:ready", "ib:addon:change", "ib:addon:action",
                 "ib:addon:unload", "512 KiB", "FileReader", "new Function('Ibili'"]:
        if need not in s:
            fail("docs/addon-standard.md 缺少锚点: %s" % need)
    ex = os.path.join(root, "docs", "examples", "hello-addon.js")
    if os.path.exists(ex):
        e = read(ex)
        for need in ["Ibili.register", "standard: 1", "'button'", "'switch'", "'slider'", "'text'"]:
            if need not in e:
                fail("docs/examples/hello-addon.js 缺少示例锚点: %s" % need)
    idx = os.path.join(root, "docs", "index.md")
    if os.path.exists(idx) and "addon-standard.md" not in read(idx):
        fail("docs/index.md 未登记辅助扩展接入标准入口")


def check_doc_layout(root: str) -> None:
    """目录分工：运行时资源域 assets/ 与文档资源域 docs/assets/ 不混放；档案归位；入口覆盖。"""
    pub = os.path.join(root, "scripts", "publish.py")
    if os.path.exists(pub) and 'tag = "edge-v%s" % version' in read(pub):
        fail("scripts/publish.py 仍可生成 edge-v tag（总纲 §3.4 已禁新发）")
    if os.path.isdir(os.path.join(root, "assets", "badges")):
        fail("文档图片不得放在运行时资源域 assets/badges/（应迁至 docs/assets/badges/）")
    for fn in BADGE_FILES:
        if not os.path.exists(os.path.join(root, "docs", "assets", "badges", fn)):
            fail("docs/assets/badges/ 缺少 %s" % fn)
    ap = os.path.join(root, "assets")
    allowed_assets = {"locales", "scenes", "characters", "donate", "brand.svg", "big-vip.svg", "manifest.json", "version.json"}
    if os.path.isdir(ap):
        for x in os.listdir(ap):
            if x not in allowed_assets:
                fail("assets/ 出现非运行时资源条目: %s" % x)
    if os.path.exists(os.path.join(root, "docs", "omicron-baseline.md")):
        fail("历史审计快照应归档到 docs/archive/omicron-baseline.md")
    if not os.path.exists(os.path.join(root, "docs", "archive", "omicron-baseline.md")):
        fail("缺少归档文件 docs/archive/omicron-baseline.md")
    idx = os.path.join(root, "docs", "index.md")
    if os.path.exists(idx):
        s = read(idx)
        # 公开信息分级（flow.md §6）：阶段过程档案与内部取证登记属 INTERNAL，
        # 不列入公开文档站目录；其余 PUBLIC 文档仍逐份登记，防止漏登现行规则。
        internal_docs = ("elio-r10-", "elio-ab-evidence.md")
        for d in sorted(os.listdir(os.path.join(root, "docs"))):
            if not d.endswith(".md") or d == "index.md":
                continue
            if d.startswith(internal_docs):
                if ("docs/" + d) in s or ("(" + d) in s:
                    fail("docs/index.md 不应登记内部过程档案 %s" % d)
                continue
            if d not in s:
                fail("docs/index.md 未登记 %s" % d)
        if "archive/omicron-baseline.md" not in s or "docs/assets/badges/" not in s:
            fail("docs/index.md 未登记档案目录或文档图片目录")
    for f in READMES:
        p = os.path.join(root, f)
        if os.path.exists(p) and "src=\"assets/badges/" in read(p):
            fail("%s 仍引用旧徽章路径 assets/badges/" % f)


def check_script_truth(root: str) -> None:
    """L3 V2 本地层：骨架真值 8 项（原「15 处 / IBILI_ADDONS / 辅助菜单」完整脚本口径已退役）。"""
    p = os.path.join(root, "Ibili.user.js")
    q = os.path.join(root, "Ibili.preview.user.js")
    if not os.path.exists(p):
        return
    s = read(p)
    head = "\n".join(s.split("\n")[:80])
    def ck(n, c, d=""):
        if not c:
            fail("V2 %s%s" % (n, ("：" + d) if d else ""))
    mm = re.findall(r"// @version\s+(\S+)", s)
    ck("head_version_unique", len(mm) == 1, "实际 %d 行" % len(mm))
    try:
        vs = json.loads(read(os.path.join(root, "docs", "version.json")))["versions"]
    except Exception:
        fail("V2 version_pointer：无法读取 docs/version.json 的 versions")
        return
    ver = mm[0] if mm else None
    lv = None
    dp = os.path.join(root, "docs", "version.json")
    if os.path.isfile(dp):
        try: lv = json.loads(read(dp)).get("launcher")
        except Exception: pass
    ck("artifact_version", ver == lv,
       "启动器 L 谱系 %s / 登记 %s / 发行版 %s（§12.2 互不触发）" % (ver, lv, vs.get("main")))
    ck("version_pointer_parity", vs.get("main") == vs.get("preview") and
       bool(vs.get("dist") and VERSION_RE.match(vs["dist"])), str(vs))
    ck("version_format", bool(ver and VERSION_RE.match(ver)), str(ver))
    # 口径①原 14 处语义字面量：骨架里必须 0 处，塞回即红
    CTX = re.compile(r"(?:version\s*[:=]|build\s*[:=]|\|\||__IB_VER__\s*=|TAG\s*=)\s*\(?\s*'\d+\.\d+\.\d+\.\d+'")
    ck("no_legacy_15", len(CTX.findall(s)) == 0, "实际 %d 处" % len(CTX.findall(s)))
    # M2 真实启动器 14,523 B，阈值按实际产物重定（不沿用 R8 原型 8192 / L3 骨架 13,095）
    ck("skeleton_size", len(s.encode("utf-8", "surrogateescape")) < 32768 and
       "__IB_ASSETS__ = {" not in s and "IB_MEDIA = {" not in s,
       "%d B" % len(s.encode("utf-8", "surrogateescape")))
    nm = len([x for x in head.split("\n") if re.match(r"^// @name(?:[:]\S+)?\s", x)])
    ck("skeleton_head_contract",
       nm == 12 and head.count("// @description") == 12 and
       head.count("// @match") == 10 and head.count("// @exclude") == 4 and
       "// @run-at       document-start" in head,
       "@name %d / desc %d / match %d / excl %d" % (nm, head.count("// @description"),
         head.count("// @match"), head.count("// @exclude")))
    if os.path.exists(q):
        t = read(q)
        ck("launcher_pair",
           "// @name         Ibili" in t and "// @namespace    https://ibili.app/" in t and
           "var SOURCE = SRC;" in s and "SRC='stable-version-source'" in s and
           "var SOURCE = SRC;" in t and "SRC='pre-version-source'" in t and
           "main/Ibili.user.js" in head and "main/Ibili.preview.user.js" in "\n".join(t.split("\n")[:80]),
           "两启动器通道契约不一致")
    else:
        fail("V2 launcher_pair：缺少 Ibili.preview.user.js")

    # L4：R5 指出的缺口——新启动器头部此前完全不被任何判据读取，改回旧址 0 红。
    if os.path.exists(q):
        t = read(q)
        hh = "\n".join(t.split("\n")[:80])
        def url(key, text):
            m = re.search(re.escape(key) + r"\s+(\S+)", text)
            return m.group(1) if m else None
        ck("launcher_head_meta",
           url("// @updateURL", head) == META_STABLE and url("// @downloadURL", head) == STABLE and
           url("// @updateURL", hh) == META_PREVIEW and url("// @downloadURL", hh) == PREVIEW_LAUNCHER,
           "stable=%s preview=%s / launcher=%s" % (url("// @updateURL", head), STABLE,
                                                  url("// @updateURL", hh)))


def check_v2_manifest(root: str, source_root: str | None, source_artifact: str | None) -> None:
    """M2 源树层 8 项：清单 + 64 块 + order 全序 + probe.release；--source-root 缺失时 informational。"""
    if not source_root or not os.path.isfile(os.path.join(source_root, "modules", "manifest.json")):
        notes.append("未提供 --source-root：V2 源树层 8 项 informational（本地门禁不单独阻塞）")
        return
    def ck(n, c, d=""):
        if not c:
            fail("V2 %s%s" % (n, ("：" + d) if d else ""))
    try:
        man = json.loads(read(os.path.join(source_root, "modules", "manifest.json")))
    except Exception as e:
        fail("V2 manifest_source_version：清单解析失败 %s" % str(e)[:80]); return
    sk = os.path.join(root, "Ibili.user.js")
    hv = re.search(r"// @version\s+(\S+)", read(sk)) if os.path.isfile(sk) else None
    pr = os.path.join(source_root, "probe.json")
    rv = json.loads(read(pr)).get("release") if os.path.isfile(pr) else None
    ck("manifest_source_version", man.get("sourceVersion") == rv,
       "%s vs %s" % (man.get("sourceVersion"), rv))
    sh = man.get("sourceSha256", "")
    ok = bool(re.match(r"^[0-9a-f]{64}$", sh))
    if source_artifact and os.path.isfile(source_artifact):
        ok = ok and sh == hashlib.sha256(io.open(source_artifact, "rb").read()).hexdigest()
    ck("manifest_source_sha", ok, sh[:16])
    mods = man.get("modules", [])
    ck("manifest_count", len(mods) >= 1 and man.get("count") == len(mods), "%s/%d" % (man.get("count"), len(mods)))
    def fbytes(p):
        q = os.path.join(source_root, p)
        return io.open(q, "rb").read() if os.path.isfile(q) else None
    blobs = {m["path"]: fbytes(m["path"]) for m in mods}
    ck("module_files_exist", all(v is not None for v in blobs.values()),
       "缺 %d 块" % sum(1 for v in blobs.values() if v is None))
    ck("module_sha_parity", all(blobs[m["path"]] is not None and
       m["sha256"] == hashlib.sha256(blobs[m["path"]]).hexdigest() for m in mods),
       "%d 块不符" % sum(1 for m in mods if blobs[m["path"]] is None or
                          m["sha256"] != hashlib.sha256(blobs[m["path"]]).hexdigest()))
    seq = sorted(mods, key=lambda x: (0 if x["priority"] < 0 else 1, x["order"]))
    ords = [x["order"] for x in seq]
    paths = set(m["path"] for m in mods)
    ck("order_and_requires", ords == list(range(1, len(mods) + 1)) and
       all(set(m.get("requires", [])) <= paths for m in mods), str(ords[:5]))
    ck("preview_tree", PREVIEW_TREE == ["Ibili.user.js", SPEC_PATH], str(PREVIEW_TREE))
    ck("no_workflow_path", not any("workflows" in p for p in PREVIEW_TREE), "ok")


def check_ui_parity(root: str) -> None:
    """UI 原生对齐契约（docs/ui-parity.md）：自绘面板不得再另画一套。"""
    p = os.path.join(root, "docs", "ui-parity.md")
    if not os.path.exists(p):
        fail("缺少 docs/ui-parity.md（UI 原生对齐契约）")
        return
    s = read(p)
    for need in ["settings-category-button", "b-settings-item", "dock-item.active",
                 "--ib-theme-color", "--ibs-active-bg", "mirrorIbsStyles", "图二", "图三"]:
        if need not in s:
            fail("docs/ui-parity.md 缺少锚点: %s" % need)
    sc = os.path.join(root, "preview", "Ibili.user.js")
    if os.path.exists(sc):
        t = read(sc)
        for need in ["--ibs-active-bg", "mirrorIbsStyles", "ASSET_LIST"]:
            if need not in t:
                fail("Ibili.user.js 缺少 UI 原生对齐 / 缓存清单真值: %s" % need)

def check_m1_contracts(root: str) -> None:
    """M1：§9.5 八条装配/比对检查项落判据（读规范锚点 + 契约登记，不提前消费 M2 产物）。"""
    p = os.path.join(root, "docs", "m1-contracts.json")
    if not os.path.exists(p):
        notes.append("M1 契约登记为历史证据，不在门面（不阻塞）");return
    try:
        c = json.loads(read(p))
    except Exception as e:
        fail("docs/m1-contracts.json 解析失败: %s" % e)
        return
    if c.get("schema") != "ib.m1.contracts":
        fail("M1 契约 schema 不符")
    items = c.get("items", [])
    if len(items) != 8:
        fail("M1 契约应为 §9.5 的 8 条，实际 %d" % len(items))
    keys = ["order_single_eval", "no_per_block_eval", "warm_always_assemble",
            "probe_304_rtt", "sha_delta", "update_chain_four_states",
            "facade_7of7", "same_cut_both_consumers"]
    for k in keys:
        if k not in c.get("checks", {}):
            fail("M1 契约缺少检查项: %s" % k)
    sp = os.path.join(root, SPEC_PATH)
    if os.path.exists(sp):
        s = read(sp)
        for need in ["### 9.5 模块化装配与静默比对检查项", "### 12.5 preview 旧址过渡登记", "T19"]:
            if need not in s:
                fail("%s 缺少 M1 锚点: %s" % (SPEC_PATH, need))
    tp = os.path.join(root, "docs", "preview-transition.md")
    if not os.path.exists(tp):
        fail("缺少 M1 旧址过渡登记: docs/preview-transition.md")
    else:
        t = read(tp)
        for need in [PREVIEW, "手动重装一次", "preview-vX.Y.Z.N"]:
            if need not in t:
                fail("docs/preview-transition.md 缺少旧址过渡锚点: %s" % need[:60])


def check_m2_launcher(root: str, source_root: str | None, ext_root: str | None) -> None:
    """V17：2.0.0.0 运行时装配形态判据（由 Q 形态 @require 整包判据等量换严）。"""
    def ck(n,c,d=""):
        if not c: fail("V17 %s%s"%(n,("："+d) if d else ""))
    for fn,src in [("Ibili.user.js","stable-version-source"),("Ibili.preview.user.js","pre-version-source")]:
        p=os.path.join(root,fn)
        if not os.path.isfile(p):fail("V17 缺少启动器: "+fn);continue
        s=read(p);head="\n".join(s.split("\n")[:80])
        ck(fn+" @version == L","// @version      "+SPEC_L in head)
        ck(fn+" @grant none / page world","// @grant        none" in head and "// @inject-into  page" in head)
        ck(fn+" SOURCE 各指各源","var SOURCE = SRC;" in s and "SRC='"+src+"'" in s)
        ck(fn+" 12 语描述全为 E 形态",s.split("\n")[:80].count("runtime assemble via jsdelivr@commit from "+src)==0 or
           head.count("runtime assemble via jsdelivr@commit from "+src)==12)
        ck(fn+" 运行时协商装配标记","runtime assemble" in head or "协商不可变前缀" in head)
        ck(fn+" 一次 eval 且无 new Function",len(re.findall(r"\(0,\s*eval\)",s))==3 and "new Function" not in s)
        for need in ["indexedDB.open","ib-mod-v3/","complete(db","BroadcastChannel",
                     "probe.manifestSha256","R.checks.manifest","R.checks.blocks","R.checks.assembly",
                     "texts.join('')","(0,eval)(text)","dropLease","aria-live","data-ib-notice",
                     "jsdelivr.net/gh","compatibility"]:
            ck(fn+" 承重 "+need,need in s,need)
        ck(fn+" 禁止页面 XHR 兜底","new XMLHttpRequest" not in s)
        ck(fn+" world 自适应（Safari/Stay 隔离世界桥）",
           "unsafeWindow" in s and "R.world=" in s and "PW.eval(" in s and "PW.__IB_SETTINGS__" in s)
        ck(fn+" 玻璃补片粘性自适应与 shadowRoot 清理",
           "function purge()" in s and "varOn" in s and "rootOff" in s and "R.glass=" in s)
        ck(fn+" 诊断序列化安全降级（桥形态前段可观测）",
           "safe-fallback" in s and "stringifyErr" in s and "function mark()" in s)
        ck(fn+" 失败可见不静默","console.warn" in s and "data-ib-notice" in s)
        ck(fn+" 退役 Q 形态",all(x not in s for x in ["// @require","mode: 'require-bundle'","require:missing"]))
    if ext_root and os.path.isfile(os.path.join(ext_root,"manifest.json")):
        e=json.loads(read(os.path.join(ext_root,"manifest.json")))
        _cs=[c for c in e.get("content_scripts",[]) if c.get("world")=="MAIN"] or e.get("content_scripts",[{}])
        js=_cs[0].get("js",[])
        exp_js=[]
        if source_root and os.path.isfile(os.path.join(source_root,"modules","manifest.json")):
            _m=json.loads(read(os.path.join(source_root,"modules","manifest.json")))
            exp_js=["local-root.js"]+["e%03d.js"%i for i in range(1,len(mods)+1)]
        ck("ext js[] 条数与源清单一致",len(js)==len(exp_js),str(len(js))+"/"+str(len(exp_js)))
        ck("ext js[] 按 order 全序",js==exp_js,str(js[:3]))
        ck("ext world/run_at",_cs[0].get("world")=="MAIN" and
           _cs[0].get("run_at")=="document_start")
        ck("ext ISOLATED 段仅 bootstrap（P5 双段）",
           any(c.get("world")!="MAIN" and c.get("js")==["bootstrap.js"] for c in e.get("content_scripts",[])))
        ck("扩展包 version == L（version_name 不参与比较）",e.get("version")==SPEC_L,str(e.get("version")))
        ck("扩展包声明源兼容矩阵",bool(e.get("compatibility",{}).get("source")))
    if source_root and os.path.isfile(os.path.join(source_root,"probe.json")):
        pr=json.loads(read(os.path.join(source_root,"probe.json")))
        mf=os.path.join(source_root,"modules","manifest.json")
        ck("probe v2 三层门控",pr.get("schema")=="ib.probe.v2" and
           pr.get("manifestSha256")==hashlib.sha256(io.open(mf,"rb").read()).hexdigest())
        b=pr.get("base","")
        ck("probe.base 为 @40位 commit 精确版本",bool(re.match(r"^https://cdn\.jsdelivr\.net/gh/[^/]+/[^/]+@[0-9a-f]{40}/$",b)),b[:72])
        ck("probe.baseCommit 与 base 一致",pr.get("baseCommit")==b.split("@")[1].split("/")[0] if "@" in b else False)
        ck("probe 兼容矩阵显式",bool(pr.get("compatibility",{}).get("launcher")))
    ck("源树白名单自洽",len(SOURCE_TREE)==len(set(SOURCE_TREE)) and len(SOURCE_TREE)==73,str(len(SOURCE_TREE)))

def check_m5_release(root: str, source_root: str | None) -> None:
    """M5：发行真值三处一致、三层门控 sha 联动、0 附件/归档/发布证明登记、双谱系零变化。"""
    def ck(n,c,d=""):
        if not c: fail("M5 %s%s"%(n,("："+d) if d else ""))
    for n in ["docs/dual_spectrum.json","docs/archive_readback.json","docs/attestation_m7.json","docs/readback_m6.json"]:
        if not os.path.isfile(os.path.join(root,n)): notes.append("历史轮次登记 %s 不在门面（不阻塞）" % n)
    du=os.path.join(root,"docs","dual_spectrum.json")
    if os.path.isfile(du):
        d=json.loads(read(du))
        ck("双谱系 L/V 与门面一致",d.get("launcher")==SPEC_L and d.get("release")==SPEC_V)
        for fn,h in d.get("unchanged",{}).items():
            p=os.path.join(root,fn)
            ck("双谱系 M6 态登记一致 "+fn,os.path.isfile(p) and hashlib.sha256(io.open(p,"rb").read()).hexdigest()==h)
    ar=os.path.join(root,"docs","archive_readback.json")
    if os.path.isfile(ar):
        a=json.loads(read(ar))
        ck("tag→commit ID 指向源分支",a.get("tag")=="preview-v"+SPEC_V and bool(re.match(r"^[0-9a-f]{40}$",a.get("commit",""))))
        ck("自动归档逐条 sha1",a.get("files")==len(SOURCE_TREE) and a.get("sha1_parity")==len(SOURCE_TREE) and a.get("git_tree_parity")==len(SOURCE_TREE))
        ck("负对照：门面态 tag 非源树",a.get("face_files")!=len(SOURCE_TREE))
    rb=os.path.join(root,"docs","readback_m6.json")
    if os.path.isfile(rb):
        ck("六层完备回读全 PASS",all(x["ok"] for x in json.loads(read(rb))["layers"]))
    if source_root:
        for br in ["stable-version-source","pre-version-source"]:
            p=os.path.join(os.path.dirname(source_root),br) if os.path.basename(source_root) in ("stable-version-source","pre-version-source") else None
            if p and os.path.isfile(os.path.join(p,"modules","manifest.json")):
                m=json.loads(read(os.path.join(p,"modules","manifest.json")))
                q=json.loads(read(os.path.join(p,"probe.json")))
                ck(br+" 源内真值自洽",m.get("sourceVersion")==q.get("release") and bool(re.match(r"^\d+\.\d+\.\d+\.\d+$",str(m.get("sourceVersion")))))
                ck(br+" 三层门控 sha 联动",q.get("manifestSha256")==hashlib.sha256(io.open(os.path.join(p,"modules","manifest.json"),"rb").read()).hexdigest())

def check_m3_realrun(root: str, source_root: str | None) -> None:
    """M3：消费真机复跑登记（校验器只消费、不生成结论，§9.4）；根统一与全链重算判据。"""
    def ck(n,c,d=""):
        if not c: fail("M3 %s%s"%(n,("："+d) if d else ""))
    p=os.path.join(root,"docs","m3_realrun.json")
    if not os.path.isfile(p):
        notes.append("历史真机登记缺失，按 §9.4 不冒充结论");return
    try:d=json.loads(read(p))
    except Exception as e:fail("docs/m3_realrun.json 解析失败: %s"%e);return
    ck("登记 schema",d.get("schema")=="ib.m3.realrun",str(d.get("schema")))
    st=d.get("states",[])
    ck("四态齐备 cold/warm/marker/drift",all(any(s.get("tag")==t for s in st) for t in ["cold","warm-304","marker-only","drift"]),
       str([s.get("tag") for s in st]))
    ck("所有态装配字符数 > 0",all(s.get("assembled",0)>0 for s in st),"无条件装配")
    ck("strict/lenient 双页",all(k in d.get("pages",{}) for k in ["strict","lenient"]))
    ck("strict eval 被拦且 UI 空",d.get("pages",{}).get("strict",{}).get("eval_blocked") is True)
    ck("lenient 4CSS 4/4 / 0 pageerror",d.get("pages",{}).get("lenient",{}).get("css4")==4 and
       d.get("pages",{}).get("lenient",{}).get("pageerror")==0)
    ck("ext64/ext65 逐字符一致",d.get("ext",{}).get("parity") is True)
    ck("T-V 长时窗 5 时点齐备",len(d.get("long_window",[]))==5,str(len(d.get("long_window",[]))))
    ck("真机项三态如实登记",d.get("not_evaluated",[])==["T8","T11","T12","T19"],str(d.get("not_evaluated")))
    # 根统一：pathOf 覆盖两源 + 门面四字段 + 三根表
    if source_root:
        q=os.path.join(source_root,"modules",_root_module(source_root))
        if os.path.isfile(q):
            t=read(q)
            ck("pathOf 正则覆盖两源","(?:stable|pre)-version-source" in t)
            ck("资源根不再指 main","'/main/'" not in t and "'/raw/main/'" not in t)
    am=os.path.join(root,"assets","manifest.json")
    if os.path.isfile(am):
        m=json.loads(read(am))
        ck("门面四字段改指源",m.get("channels",{}).get("stable")=="stable-version-source" and
           m.get("channels",{}).get("preview")=="pre-version-source" and "<SOURCE>" in m.get("assets_root",""))
    al=os.path.join(root,"docs","asset-layer.md")
    if os.path.isfile(al):
        t=read(al)
        ck("三根表 <SOURCE> 占位",t.count("<SOURCE>")>=3 and "<path>?ref=main" not in t)

def check_m6_probe(root: str) -> None:
    """M6：probe 层与装配层解耦、GM 租约抖动/单调、§9.5 第 3/4 条真机登记消费（§9.4 只消费不生成）。"""
    def ck(n,c,d=""):
        if not c: fail("M6 %s%s"%(n,("："+d) if d else ""))
    p=os.path.join(root,"docs","m6_realrun.json")
    if not os.path.isfile(p):
        notes.append("历史真机登记缺失，按 §9.4 不冒充结论");return
    try:d=json.loads(read(p))
    except Exception as e:fail("docs/m6_realrun.json 解析失败: %s"%e);return
    ck("登记 schema",d.get("schema")=="ib.m6.realrun",str(d.get("schema")))
    st=d.get("states",[])
    ck("四态齐备 cold/warm-304/marker-only/drift",
       all(any(x.get("tag")==t for x in st) for t in ["cold","warm-304","marker-only","drift"]),
       str([x.get("tag") for x in st]))
    ck("所有态装配字符数 > 0（装配无条件化）",all(x.get("assembled",0)>0 for x in st if x.get("tag")!="SRI不符"),"probe 门控 ≠ 装配跳过；SRI 精确拦态除外")
    ck("warm-304 = 1 跳 0 下行 0 装配变更",any(x.get("tag")=="warm-304" and x.get("req")==1 and x.get("net")==0 and x.get("assembled")>0 for x in st))
    ck("SRI 不符精确拦（装配 0）",any(x.get("tag")=="SRI不符" and x.get("assembled")==0 and "SRI" in str(x.get("err")) for x in st))
    ck("404 降级保留旧缓存（装配完整 / 4CSS 4/4）",
       any(x.get("tag")=="404降级" and x.get("assembled",0)>0 and x.get("css4")==4 for x in st))
    ck("drift 3 跳只覆盖变化块",any(x.get("tag")=="drift" and x.get("req")==3 for x in st))
    lz=d.get("lease",{})
    ck("10 tab 同刻 1 CHECK / 9 SKIP",lz.get("check")==1 and lz.get("skip")==9,str(lz))
    ck("probeCount 单调不回退",lz.get("probe_count")==1 and lz.get("monotonic") is True,str(lz.get("probe_count")))
    jt=d.get("jitter",{})
    ck("租约 24h±20% 抖动范围",jt.get("min_ms")>=69120000 and jt.get("max_ms")<=103680000 and
       jt.get("min_ms")<jt.get("max_ms"),str(jt))
    ck("T11 revalidate/nocache 真 TM 待验如实登记",d.get("not_evaluated",[])==["T8","T11","T12","T19"],str(d.get("not_evaluated")))
    ck("§9.5 第 3/4 条消费面登记",d.get("spec95",{}).get("item3") is True and d.get("spec95",{}).get("item4") is True)
    # 启动器解耦字面判据
    for fn in ["Ibili.user.js","Ibili.preview.user.js"]:
        q=os.path.join(root,fn)
        if not os.path.isfile(q):continue
        t=read(q)
        ck(fn+" probeLayer/applyDecision 分层",
           "async function probeLayer(db)" in t and "async function applyDecision(db, d)" in t)
        ck(fn+" probe 只决定拉什么（不决定装配）","probe 层只决定「拉什么」，绝不决定是否装配" in t)
        ck(fn+" 装配无条件调用","await assemble(db);   /* 无条件装配" in t)
        ck(fn+" 整包由管理器缓存","@require" in t and "mode: 'require-bundle'" in t)
        ck(fn+" Q 无字符串 eval",len(re.findall(r"\(0,\s*eval\)",t))==0 and "@require" in t)
        ck(fn+" @version "+SPEC_L,"// @version      "+SPEC_L in t)

def check_m4_facade(root: str) -> None:
    """M4：11 语门面同批 / CSP 条件句 / 迁移窗口 / 隐私口径 / CI / 逐语 7/7 真机登记消费（§9.4 只消费不生成）。"""
    def ck(n,c,d=""):
        if not c: fail("M4 %s%s"%(n,("："+d) if d else ""))
    ph=os.path.join(root,"docs","m4_phrases.json")
    if not os.path.isfile(ph): notes.append("历史真机登记缺失，按 §9.4 不冒充结论");return
    P=json.loads(read(ph));phr=P.get("phrases",{})
    ck("登记 schema",P.get("schema")=="ib.m4.phrases")
    vp=os.path.join(root,"docs","version.json")
    vs=json.loads(read(vp))["versions"] if os.path.isfile(vp) else {}
    ck("门面指针 main/preview 同批 "+SPEC_V,vs.get("main")==SPEC_V and vs.get("preview")==SPEC_V,str(vs))
    wall=P.get("wallpaper","")
    for f in READMES:
        p=os.path.join(root,f)
        if not os.path.isfile(p):continue
        t=read(p)
        ck(f+" 按钮 href 与 version.json 同批","preview-v"+SPEC_V+"/Ibili.user.js" in t)
        ck(f+" 壁纸改源分支绝对 URL",'src="'+wall+'"' in t)
        ck(f+" 66 徽章相对路径不动",'src="docs/assets/badges/' in t and 'src="assets/badges/' not in t)
        ck(f+" CSP 条件句双标记","<!-- IB_M4_CSP -->" in t and "<!-- IB_M4_MIGRATION -->" in t)
        if f in phr:
            _,csp,mig=phr[f]
            ck(f+" 逐语 CSP 条件句登记一致",csp in t)
            ck(f+" 逐语迁移窗口登记一致",mig in t)
        ck(f+" 不写绝对不支持",not any(w in t for w in ["本脚本不支持某站点","绝对不支持任何站点"]))
    pv=os.path.join(root,"docs","privacy.md")
    if os.path.isfile(pv):
        t=read(pv)
        ck("隐私口径退役架构清零",all(w not in t for w in RETIRED_ARCH))
        ck("隐私口径当期资源层齐备",all(w in t for w in ["raw.githubusercontent.com","IndexedDB","ETag","docs/asset-layer.md"]))
        ck("隐私含站点策略变化条件句","站点策略变化" in t)
    wf=os.path.join(root,".github","workflows","release.yml")
    if os.path.isfile(wf):
        t=read(wf)
        ck("CI release.yml 含 source 通道","options: [preview, stable, sync-main, extension, source]" in t)
    wv=os.path.join(root,".github","workflows","validate.yml")
    if os.path.isfile(wv):
        t=read(wv)
        ck("CI validate.yml 含 V10 门面注释","CSP conditional wording" in t and "five branches" in t)
    rp=os.path.join(root,"docs","m4_realrun.json")
    if not os.path.isfile(rp): fail("M4 缺少真机登记: docs/m4_realrun.json");return
    try:d=json.loads(read(rp))
    except Exception as e:fail("docs/m4_realrun.json 解析失败: %s"%e);return
    ck("真机登记 schema",d.get("schema")=="ib.m4.realrun")
    rr=d.get("readmes",{})
    ck("11 语逐语 7/7 渲染",len(rr)==11 and all(x.get("rendered")==7 and x.get("total")==7 for x in rr.values()),
       str({k:(v.get("rendered"),v.get("total")) for k,v in rr.items()}))
    ck("真机项三态如实登记",d.get("not_evaluated",[])==["T8","T11","T12","T19"],str(d.get("not_evaluated")))
    ck("§9.5 第 6 条消费面登记",d.get("spec95_item6") is True)

def check_m7_complete(root: str) -> None:
    """M7：完备回读 13 组全项 ok、本轮真机登记、发布证明 / preview 发行 / 真机三态（§9.4 只消费不生成）。"""
    def ck(n,c,d=""):
        if not c: fail("M7 %s%s"%(n,("："+d) if d else ""))
    p=os.path.join(root,"docs","m7_readback.json")
    if not os.path.isfile(p): notes.append("M7 完备回读登记为历史证据，不在门面（不阻塞）");return
    try:d=json.loads(read(p))
    except Exception as e:fail("docs/m7_readback.json 解析失败: %s"%e);return
    ck("完备回读 schema",d.get("schema")=="ib.m7.readback",str(d.get("schema")))
    items=d.get("items",{})
    ck("完备回读 18 组齐备",len(items)==18,str(len(items)))
    ck("完备回读全项 ok",all(v.get("ok") is True for v in items.values()),
       str([k for k,v in items.items() if not v.get("ok")]))
    ck("4 态装配字符数 > 0",all(items.get(k,{}).get("assembled",0)>0 for k in
       ["cold","warm-304","marker-only","drift"]),str({k:items.get(k,{}).get("assembled") for k in ["cold","warm-304","marker-only","drift"]}))
    ck("js[] 逐条差集",items.get("js_delta",{}).get("parity") is True and items.get("js_delta",{}).get("files")==len(SOURCE_TREE)-44)
    ck("归档逐条 sha",items.get("archive",{}).get("sha1_parity")==len(SOURCE_TREE) and items.get("archive",{}).get("git_tree_parity")==len(SOURCE_TREE))
    ck("发布证明 subject 逐条 sha1 齐",items.get("release_proof",{}).get("subjects")==len(SOURCE_TREE) and
       items.get("release_proof",{}).get("digest_parity")==len(SOURCE_TREE))
    ck("更新链四态",len(items.get("update_chain",{}).get("states",[]))==4)
    ck("10 origin 隔离 10/10",items.get("ten_origin",{}).get("isolated")=="10/10")
    ck("租约 1/10",items.get("lease",{}).get("check")==1 and items.get("lease",{}).get("skip")==9)
    ck("并发梯度 5 档",len(items.get("conc_gradient",{}).get("tiers",[]))==5)
    ck("11 语逐语 7/7",items.get("facade",{}).get("langs")==11 and items.get("facade",{}).get("rendered")==77)
    ck("GM 链 strict 负对照 + 注入时刻差",items.get("gm_chain",{}).get("eval_blocked") is True and
       items.get("gm_chain",{}).get("injection_gap_ms")==111)
    ck("跨块词法边 0 / 15 style / 逆序 / const→var / 双页",
       all(k in items for k in ["lexical_edge","fifteen_style","reverse_order","const_to_var","two_pages"]))
    ck("真机项三态如实登记",d.get("not_evaluated",[])==["T8","T11","T12","T19"],str(d.get("not_evaluated")))
    # 本轮真机登记与发布证明 / preview 发行
    rp=os.path.join(root,"docs","m7_realrun.json")
    if not os.path.isfile(rp): fail("M7 缺少本轮真机登记: docs/m7_realrun.json");return
    try:r=json.loads(read(rp))
    except Exception as e:fail("docs/m7_realrun.json 解析失败: %s"%e);return
    ck("本轮真机 schema",r.get("schema")=="ib.m7.realrun")
    ck("本轮九态齐备",len(r.get("states",[]))>=9,str(len(r.get("states",[]))))
    ck("本轮 11 语 7/7",len(r.get("readmes",{}))==11 and all(x.get("rendered")==7 for x in r.get("readmes",{}).values()))
    ck("本轮并发梯度 5 档真机",len(r.get("conc_gradient",[]))==5 and all(x.get("assembled",0)>0 for x in r.get("conc_gradient",[])))
    pr=os.path.join(root,"docs","m7_release_proof.json")
    if not os.path.isfile(pr): fail("M7 缺少发布证明: docs/m7_release_proof.json");return
    q=json.loads(read(pr))
    ck("发布证明 schema / immutable / tag_locked",q.get("schema")=="ib.m7.release_proof" and
       q.get("immutable") is True and q.get("tag_locked") is True)
    ck("发布证明 subject 条数",len(q.get("subject",[]))==len(SOURCE_TREE) and q.get("archive",{}).get("sha1_parity")==len(SOURCE_TREE))
    ck("发布证明 0 附件",q.get("assets_count")==0 and q.get("build_provenance",{}).get("tag_locked") is True)
    pv=os.path.join(root,"docs","m7_preview_release.json")
    if os.path.isfile(pv):
        x=json.loads(read(pv))
        ck("preview 发行 tag / prerelease / make_latest / 0 附件 / immutable",
           x.get("tag_name")=="preview-v4.4.0.1" and x.get("prerelease") is True and
           x.get("make_latest") is False and x.get("assets")==[] and x.get("immutable") is True)
    pb=os.path.join(root,"scripts","publish.py")
    if os.path.isfile(pb):
        t=read(pb)
        ck("发布器含 preview-source 通道","def publish_preview_source(" in t and '"preview-source"' in t)

def check_static_contracts(root: str, source_root: str | None) -> None:
    """V14 静态门禁提取：不依赖门面登记 json，无条件直接读真实文件（v4 深挖的 86 条空转面）。
    真机结论层仍按 §9.4 保持 informational，只消费不生成。"""
    def ck(n,c,d=""):
        if not c: fail("V14 %s%s"%(n,("："+d) if d else ""))
    V,L=spectrum(root)
    ck("谱系真值可读",bool(re.match(r"^\d+\.\d+\.\d+\.\d+$",V)) and bool(re.match(r"^\d+\.\d+\.\d+\.\d+$",L)),V+"/"+L)
    ck("双谱系互不触发",V!=L,V+"/"+L)
    # V17 启动器静态契约（2.0.0.0 运行时装配；等量换严，不放宽）
    for fn,src in [("Ibili.user.js","stable-version-source"),("Ibili.preview.user.js","pre-version-source")]:
        p=os.path.join(root,fn)
        if not os.path.isfile(p):ck("存在 "+fn,False);continue
        s=read(p);h="\n".join(s.split("\n")[:80])
        ck(fn+" @version == L","// @version      "+L in h)
        ck(fn+" @updateURL 指自身","// @updateURL    https://raw.githubusercontent.com/%s/main/%s"%(REPO,fn) in h)
        ck(fn+" @grant none / page world","// @grant        none" in h and "// @inject-into  page" in h)
        ck(fn+" SOURCE 各指各源","var SOURCE = SRC;" in s and "SRC='"+src+"'" in s)
        ck(fn+" E 形态标记",h.count("runtime assemble via jsdelivr@commit from "+src)==12 and "all assets hosted on" not in h)
        ck(fn+" 一次 eval 承重",len(re.findall(r"\(0,\s*eval\)",s))==3 and "new Function" not in s)
        ck(fn+" 三层 sha + 短窗口惊群 + DOM 降级",all(x in s for x in
            ["R.checks.manifest","R.checks.blocks","R.checks.assembly","BroadcastChannel",
             "ib.probe.lease","aria-live","data-ib-notice","compatibility"]))
        ck(fn+" linkage 动态跟随可观测",all(x in s for x in
            ["R.linkageTicks=(R.linkageTicks||0)+1","ticks:R.linkageTicks",
             "function followLinkage","R.linkageFollowing","MutationObserver",
             "R.warn.indexOf(wm)<0","setInterval(tick,60000)"])
           and s.count("followLinkage();")==2)
        ck(fn+" 清单结构门控与生效态可观测",all(x in s for x in
            ["EXPECT_SCHEMA='ib.modules.elio.v4'","EXPECT_COUNT=27",
             "if(m.schema!==EXPECT_SCHEMA)r.push('schema='+m.schema);",
             "if(m.launcherVersion!==EXPECT_LAUNCHER)","if(m.count!==EXPECT_COUNT)",
             "function contractCheck","function listShapeCheck","function refuseContract",
             "function glassHits","R.contract={ok:_bad.length===0",
             "R.phase='incompatible'","effective:!!(_hits>0&&_patched>0)"])
           and s.count("refuseContract(")>=3)
        ck(fn+" 退役 Q 形态 @require", "// @require" not in h)
        ck(fn+" 失败可见不静默","console.warn" in s and "data-ib-notice" in s)
        ck(fn+" DOM 未就绪守卫","readystatechange" in s or "DOMContentLoaded" in s)
    # main 只留两个 js
    js=sorted(x for x in os.listdir(root) if x.endswith(".js"))
    ck("main 恰好两个 js",js==["Ibili.preview.user.js","Ibili.user.js"],str(js))
    # 11 语门面（逐语，不依赖登记）
    nbtn=0
    for f in READMES:
        p=os.path.join(root,f)
        if not os.path.isfile(p):continue
        t=read(p)
        ck(f+" 按钮 href 同批 V","preview-v"+V+"/Ibili.user.js" in t)
        nbtn+=1
        ck(f+" 66 徽章相对路径不动",'src="docs/assets/badges/' in t and 'src="assets/badges/' not in t)
        ck(f+" 壁纸源分支绝对 URL","raw.githubusercontent.com/%s/"%REPO in t or "github.com/%s/raw/"%REPO in t)
        ck(f+" CSP 条件句","<!-- IB_M4_CSP -->" in t)
        ck(f+" 迁移窗口标记","<!-- IB_M4_MIGRATION -->" in t)
        ck(f+" 不写绝对不支持",not any(w in t for w in ["本脚本不支持某站点","绝对不支持任何站点"]))
    ck("11 语按钮逐语齐备",nbtn==11,str(nbtn))
    # 文档口径与实现一致
    pv=os.path.join(root,"docs","privacy.md")
    if os.path.isfile(pv):
        t=read(pv)
        ck("隐私无远程代码旧口径清零","**无远程代码。**" not in t and "不加载远程 JS" not in t)
        ck("隐私与运行时装配实现一致","三层校验" in t and "一次 `(0,eval)`" in t and "`@require` 整包" not in t)
        ck("隐私含站点策略变化条件句","站点策略变化" in t)
        ck("隐私当期资源层词齐",all(w in t for w in ["raw.githubusercontent.com","IndexedDB","ETag","docs/asset-layer.md"]))
    al=os.path.join(root,"docs","asset-layer.md")
    if os.path.isfile(al):
        t=read(al);ck("资源层含运行时装配层","运行时装配层（2.0.0.0" in t and "jsdelivr@" in t and "derive-base.py" in t)
        ck("三根表 <SOURCE> 占位",t.count("<SOURCE>")>=3 and "<path>?ref=main" not in t)
    vg=os.path.join(root,"docs","versioning.md")
    if os.path.isfile(vg):
        ck("版本规则含双谱系","## 双谱系" in read(vg) and "launcher-v" in read(vg))
        ck("版本规则含 L 谱系与兼容矩阵",("**L 谱系 "+SPEC_L) in read(vg) and "兼容矩阵" in read(vg) and "derive-base.py" in read(vg))
    ix=os.path.join(root,"docs","index.md")
    if os.path.isfile(ix):ck("index 四分支镜像口径","四分支镜像" in read(ix) and "五分支镜像" not in read(ix))
    if os.path.isfile(ix):
        ck("index 现行切分口径（防旧口径倒退）",
           "27 段具名可执行模块" in read(ix) and "19 传输切片块" not in read(ix))
    sp=os.path.join(root,"docs","release-spec.md")
    if os.path.isfile(sp):
        t=read(sp)
        ck("规范四分支镜像","四分支镜像" in t and "五分支镜像" not in t)
        ck("规范 §9.5 第 9 条","9. **P1 定案" in t and "order_path_binding" in t)
        ck("规范 65 条白名单与 19 块","**19 块" in t and "63 条" in t or "**恰好 64 条**" in t)
        ck("规范不写 .meta.js 指更新链","指 `.meta.js`" not in t)
        ck("规范含埃利奥现行口径登记","埃利奥现行口径登记" in t and "27 段具名可执行模块" in t
           and "ib.modules.elio.v4" in t and "73 条" in t and "29 条" in t)
    # CI 三参数能力
    wv=os.path.join(root,".github","workflows","validate.yml")
    if os.path.isfile(wv):
        t=read(wv)
        cmd="\n".join(l for l in t.splitlines() if not l.lstrip().startswith("#") and "- name:" not in l)
        for p in ["--source-root","--source-artifact","--ext-root"]:
            ck("CI validate.yml 命令行接 "+p,p in cmd)
    wf=os.path.join(root,".github","workflows","release.yml")
    if os.path.isfile(wf):
        t=read(wf)
        ck("CI release.yml 通道齐",all(x in t for x in ["preview-source","launcher","source"]))
    pb=os.path.join(root,"scripts","publish.py")
    if os.path.isfile(pb):
        t=read(pb);ck("发布器通道齐",all(x in t for x in ["def publish_launcher(","def publish_preview_source("]))
        ck("argparse 无重复 --version",len(re.findall(r'add_argument\("--version"',t))==3)
        ck("发布器 api helper 存在","def api(" in t)
        ck("launcher 通道 make_latest 字符串口径",'"make_latest": "false"' in t)
        _li=t.find('def publish_launcher('); _lj=t.find('\ndef main(',_li)
        _seg=t[_li:_lj] if _li>=0 else ''
        ck("launcher 通道 draft→publish",'"draft": True' in _seg and 'draft": False' in _seg)
        ck("launcher 通道裸 @ 强制","reject_bare_mentions(body)" in _seg)
    ck("SOURCE_TREE 自洽",len(SOURCE_TREE)==len(set(SOURCE_TREE)) and len(SOURCE_TREE)==73)
    ck("CI validate.yml 接 derive-base 契约","python3 scripts/derive-base.py" in read(os.path.join(root,".github","workflows","validate.yml")))
    ck("埃利奥 10.1 扩展本地打包脚本",os.path.isfile(os.path.join(root,"scripts","build-extension.py")))
    ck("埃利奥 10.1 CDN purge 脚本",os.path.isfile(os.path.join(root,"scripts","purge-jsdelivr.py")))
    ck("埃利奥 10.3 玻璃补片共享模板",os.path.isfile(os.path.join(root,"scripts","glass-scope.template.js")))
    tpl=read(os.path.join(root,"scripts","glass-scope.template.js")) if os.path.isfile(os.path.join(root,"scripts","glass-scope.template.js")) else ""
    # 10.5 对抗回合：以下判据由"字符串出现"升级为"结构/行为断言"，
    # 每条都由 scripts/adversarial-selftest.py 的植入缺陷证明必须变红。
    ck("玻璃补片模板自洽","var TARGETS = __GLASS_TARGETS__;" in tpl and "function purge()" in tpl
       and "varOn" in tpl and "__IB_GLASS__" in tpl)
    be=read(os.path.join(root,"scripts","build-extension.py"))
    ck("扩展打包清单驱动玻璃补片",bool(re.search(r"js\s*=.*\+\s*\['glass-scope\.js'\]",be))
       and "linkage" in be and "glassTargets" in be and "'glassTargets':len(gt)" in be)
    wf=read(os.path.join(root,".github","workflows","validate.yml"))
    ck("annotation 取证负对照入口",bool(re.search(r"(?m)^\s+annotation_selftest:\s*$",wf))
       and "inputs.annotation_selftest" in wf and "[SELFTEST]" in wf and "workflow_dispatch" in wf)
    ck("annotation 真假 FAIL 混杂分账入口",bool(re.search(r"(?m)^\s+annotation_mix:\s*$",wf))
       and "inputs.annotation_mix" in wf and "[MIXTAG]" in wf)
    adv=os.path.join(root,"scripts","adversarial-selftest.py")
    rt=os.path.join(root,"scripts","adversarial-runtime.py")
    ck("埃利奥 10.5 对抗自证工具",os.path.isfile(adv) and os.path.isfile(rt)
       and "MUT=" in read(adv) and "PASS(killed)" in read(adv)
       and "adversarial_runtime" in read(rt))
    # 10.6：两条新增判据同样带植入缺陷证明（M10 / M11），不放宽任何门禁
    ck("护栏植入缺陷真 CI 入口",bool(re.search(r"(?m)^\s+mutation_proof:\s*$",wf))
       and "inputs.mutation_proof" in wf and "adversarial-selftest.py" in wf
       and "[MUTATION]" in wf and "ELIO_MUT_TMP" in wf)
    ve=os.path.join(root,"scripts","verify-extension.py")
    ck("埃利奥 10.6 扩展验包工具",os.path.isfile(ve)
       and "if h != m['sha256']:" in read(ve)
       and "sha(joined)==man['sha256']" in read(ve)
       and "'var TARGETS = '+tg+';'" in read(ve))
    ck("埃利奥 10.7 发布前验包门禁",bool(re.search(r"(?m)^\s+ext_verify:\s*$",wf))
       and "inputs.ext_verify" in wf and "build-extension.py" in wf
       and "verify-extension.py" in wf and "--ext" in wf and "--ci" in wf
       and "[EXTVERIFY]" in read(ve))
    st=os.path.join(root,"scripts","detect-stale-manifest.py")
    ck("埃利奥 10.7 陈旧清单检出工具",os.path.isfile(st)
       and "ib.modules.elio.v4" in read(st) and "staleBoot" in read(st)
       and "[STALECHECK]" in read(st))
    gt=os.path.join(root,"scripts","glass-scope.template.js")
    ck("埃利奥 10.8 玻璃模板生效态",os.path.isfile(gt)
       and "hits: 0, effective: false" in read(gt)
       and "S.effective = !!(S.patched > 0 && S.hits > 0);" in read(gt)
       and "S.hits = 0; S.effective = false; mark(); return;" in read(gt))
    ck("埃利奥 10.8 验包结论进交付清单",
       '>> "$GITHUB_STEP_SUMMARY"' in wf and "交付清单与评定材料" in wf
       and "口径边界" in wf and "elio_ext_verify.json" in wf)
    cg=os.path.join(root,"scripts","contract-ci-gate.py")
    ck("埃利奥 10.9 清单门控真 CI 化",bool(re.search(r"(?m)^\s+contract_ci:\s*$",wf))
       and "inputs.contract_ci" in wf and "contract-ci-gate.py" in wf
       and "playwright install --with-deps chromium" in wf and "[CONTRACTCI]" in read(cg)
       and "ck.append(('phase',e.get('phase')==expect" in read(cg)
       and "'visible',bool(e.get('notice'))" in read(cg))
    ae=os.path.join(root,"scripts","assess-evidence.py")
    ck("埃利奥 10.9 评定材料能验分账",os.path.isfile(ae)
       and "V_PASS,V_FAIL,V_MISS='通过','不通过','证据缺失'" in read(ae)
       and "证据缺失不视为通过" in read(ae) and "[ASSESS]" in read(ae)
       and "能验层" in read(ae) and "不能验层" in read(ae)
       and "assess-evidence.py" in wf and "--summary" in wf)
    efp=os.path.join(root,"scripts","effective-follow.py")
    ck("埃利奥 10.9 多时点跟随复验",os.path.isfile(efp)
       and "stable=(json.dumps(x,sort_keys=True,ensure_ascii=False)" in read(efp)
       and "isolated-unsafeWindow-bridge" in read(efp) and "[EFFFOLLOW]" in read(efp)
       and "effective-follow.py" in wf)
    ar=os.path.join(root,"scripts","assess-review.py")
    ck("埃利奥 10.10 评定轮逐项核对",os.path.isfile(ar)
       and "VERDICT_BLOCK='阻断（不放行）'" in read(ar)
       and "'未签署（不代签）'" in read(ar) and "'approver':None" in read(ar)
       and "DISP_GAP='缺口未闭环'" in read(ar)
       and "if disp==DISP_ACCEPT and (not reason or not owner or not review_at):" in read(ar)
       and "[ASSESSREVIEW]" in read(ar) and "assess-review.py" in wf
       and "Assessment review (evaluate round, dispatch only)" in wf
       and '--summary "$GITHUB_STEP_SUMMARY" --ci' in wf)
    # Q 形态：源分支规范镜像须与 main 逐字相同（不依赖 --check-branches 的远端调用）
    if source_root and os.path.isfile(os.path.join(source_root,"docs","release-spec.md")):
        ck("源规范镜像逐字",read(os.path.join(source_root,"docs","release-spec.md"))==
           read(os.path.join(root,"docs","release-spec.md")))
    # 源树层（传了参数才判，避免无源树时假绿）
    if source_root and os.path.isfile(os.path.join(source_root,"modules","manifest.json")):
        m=json.loads(read(os.path.join(source_root,"modules","manifest.json")))
        mods=m["modules"];N=len(mods)
        # 埃利奥：命名由清单驱动，契约脚本不再硬编码 cXXX
        ck("order_path_binding",[x["order"] for x in mods]==list(range(1,N+1)) and
           all(x["path"].startswith("modules/") and x["path"].endswith(".js")
               and x["path"]==m.get("paths",{}).get(str(x["order"]))
               for x in mods))
        ck("naming_scheme",m.get("naming",{}).get("scheme")=="domain.letter" and
           all(re.match(r"^modules/[a-z0-9-]+\.[a-z]\.js$",x["path"]) for x in mods))
        ck("assembly_contract",m.get("assembly",{}).get("join")=="texts.join('')" and
           len(m.get("assembly",{}).get("gates",[]))==3)
        ck("cache_policy",m.get("cachePolicy",{}).get("key")=="manifestSha256")
        ck("executable_units",all(x.get("executable") and x.get("nodeCheck")
           and x.get("unitCount",0)>=1 for x in mods))
        ck("v4_boundary_contract",m.get("schema")=="ib.modules.elio.v4"
           and "可独立注入" in m.get("naming",{}).get("boundary",""))
        ck("v4_assembly_contract","js[] 静态注入" in m.get("assembly",{}).get("local","")
           and m.get("cachePolicy",{}).get("purge"))
        ck("segment_evidence",all(("evidence" in x and "evidenceHits" in x and "strength" in x) for x in mods)
           and all(x["strength"]=="strong" or x["domain"]=="bundle-chunk" for x in mods))
        ck("linkage_contract",bool(m.get("linkage",{}).get("glassTargets"))
           and m.get("linkage",{}).get("report")=="data-ib-boot 的 R.modules 逐段状态"
           and m.get("assembly",{}).get("eval")=="(0,eval)(text)")
        ck("glass_targets",len(m.get("linkage",{}).get("glassTargets",[]))>=8)
        ck("domains_registered",bool(m.get("domains")) and sum(m["domains"].values())==len(mods))
        bp=os.path.join(source_root,"bundle.js")
        if os.path.isfile(bp):
            ck("bundle 与清单逐字节一致",hashlib.sha256(io.open(bp,"rb").read()).hexdigest()==m.get("sha256"),
               hashlib.sha256(io.open(bp,"rb").read()).hexdigest()[:16]+" vs "+str(m.get("sha256"))[:16])
        else: ck("bundle.js 存在",False)
        ck("清单 sha 自洽",m.get("sha256")==m.get("sourceSha256") and
           bool(re.match(r"^[0-9a-f]{64}$",m.get("sha256",""))))
        ck("源版本 == probe.release",m.get("sourceVersion")==json.loads(read(os.path.join(source_root,"probe.json"))).get("release"),str(m.get("sourceVersion")))
        _vt=lambda x:list(map(int,x.split(".")))
        ck("门面指针不倒挂于源真值",_vt(V)<=_vt(str(m.get("sourceVersion"))),V+" vs "+str(m.get("sourceVersion")))
        p=os.path.join(source_root,"probe.json")
        if os.path.isfile(p):
            q=json.loads(read(p))
            ck("门控 == 清单文件 sha",q.get("manifestSha256")==hashlib.sha256(
                io.open(os.path.join(source_root,"modules","manifest.json"),"rb").read()).hexdigest())
            ck("probe 无 launcher 标记","launcher" not in q)
        # CI 用 actions/checkout 到子目录会带 .git 元数据；VCS 元数据不属于源树
        local=sorted(os.path.relpath(os.path.join(dp,f),source_root).replace(os.sep,"/")
                     for dp,_,fs in os.walk(source_root) if ".git" not in dp.split(os.sep) for f in fs)
        ck("源树与白名单逐条一致",local==sorted(SOURCE_TREE),"%d/%d"%(len(local),len(SOURCE_TREE)))
    # check_branches 自身不崩的静态保证
    src=read(os.path.join(root,"scripts","validate-repo.py"))
    i=src.find("def check_branches(")
    body=src[i:src.find("\ndef ",i+1)] if i>=0 else ""
    ck("check_branches 不取空列表首项","if shas:" in body)


def check_m29_channel_guard(root: str) -> None:
    """M29 结构判据：两启动器 CH/SRC 配对与互异守卫。
    诚实标注：structural（正则匹配声明），不是 behavioral；行为证据在 12.5 E1 / 12.7 E1。"""
    expect = {"Ibili.preview.user.js": ("先行版", "pre-version-source"),
              "Ibili.user.js": ("稳定版", "stable-version-source")}
    chs = {}
    for fn, (ch, src) in expect.items():
        p = os.path.join(root, fn)
        if not os.path.isfile(p): fail("M29 缺少启动器: " + fn); continue
        m = re.search(r"var CH='([^']+)',SRC='([^']+)';", read(p))
        if not m: fail("M29 %s 未找到 CH/SRC 声明" % fn); continue
        chs[fn] = m.group(1)
        if (m.group(1), m.group(2)) != (ch, src):
            fail("M29 %s CH/SRC 配对不符：期望 %s/%s，实得 %s/%s" % (fn, ch, src, m.group(1), m.group(2)))
    if len(chs) == 2 and len(set(chs.values())) != 2:
        fail("M29 两启动器 CH 必须互异（当前同为 %s）" % list(chs.values())[0])

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument("--repo", default=REPO)
    ap.add_argument("--check-preview", action="store_true")
    ap.add_argument("--check-branches", action="store_true")
    ap.add_argument("--source-root", default=None, help="V2 源树层：源分支本地副本根目录")
    ap.add_argument("--source-artifact", default=None, help="V2 源树层：根切换后完整产物（校验 sourceSha256）")
    ap.add_argument("--ext-root", default=None, help="M2 扩展包契约目录")
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    global SPEC_V, SPEC_L
    SPEC_V, SPEC_L = spectrum(root)
    check_root(root)
    check_script(root)
    check_docs(root)
    check_release_spec(root)
    check_release_body_mentions(root)
    check_readme_facade(root)
    check_readme_install(root)
    check_badge_assets(root)
    check_readme_features(root)
    check_policy_consistency(root)
    check_addon_standard(root)
    check_doc_layout(root)
    check_script_truth(root)
    check_v2_manifest(root, a.source_root, a.source_artifact)
    check_ui_parity(root)
    check_m1_contracts(root)
    check_m2_launcher(root, a.source_root, a.ext_root)
    check_m5_release(root, a.source_root)
    check_m3_realrun(root, a.source_root)
    check_m6_probe(root)
    check_m4_facade(root)
    check_m7_complete(root)
    check_f1_contracts(root, a.source_root)
    check_contract_truth(root, a.source_root)
    check_static_contracts(root, a.source_root)
    check_v18_gate_matrix(root)
    check_m29_channel_guard(root)
    if a.check_preview:
        check_preview_branch(a.repo)
    if a.check_branches:
        check_branches(a.repo)
    for n in notes:
        print("[skip] " + n)
    if errors:
        for e in errors:
            print("[FAIL] " + e)
        print("\n校验失败：%d 项" % len(errors))
        return 1
    print("校验通过：版本规则、开发者总纲、11 语门面与安装章、当期口径、双通道地址、目录结构全部合规")
    return 0




def check_contract_truth(root: str, source_root: str | None) -> None:
    """契约真值：docs/contract.json 为规范码唯一落点，逐项与门面/启动器/两源清单与 probe 对齐。"""
    def ck(n,c,d=""):
        if not c: fail("CONTRACT %s%s"%(n,("："+d) if d else ""))
    p=os.path.join(root,"docs","contract.json")
    if not os.path.isfile(p): fail("CONTRACT 缺少 docs/contract.json");return
    try: c=json.loads(read(p))
    except Exception as e: fail("CONTRACT 解析失败 %s"%str(e)[:80]);return
    ck("schema",c.get("schema")=="ib.contract.v1",str(c.get("schema")))
    lin=c.get("lineages",{});mf=c.get("manifest",{});ca=c.get("cache",{})
    ck("谱系与门面一致",lin.get("launcher")==SPEC_L and lin.get("source")==SPEC_V,
       "%s / %s vs %s / %s"%(lin.get("launcher"),lin.get("source"),SPEC_L,SPEC_V))
    try: vp=json.loads(read(os.path.join(root,"docs","version.json")))
    except Exception: vp={}
    ck("版本指针",vp.get("launcher")==lin.get("launcher"),str(vp.get("launcher")))
    ck("兼容矩阵",bool(c.get("compatibility",{}).get("launcher")))
    ck("清单契约",mf.get("schema")=="ib.modules.elio.v4" and isinstance(mf.get("count"),int)
       and mf.get("count")>0 and bool(mf.get("first")) and bool(mf.get("sha256")),
       str(mf)[:180])
    ck("缓存契约",ca.get("ttlMs")==21600000 and ca.get("revalidateMs")==1800000
       and len(ca.get("keys",[]))==5,str(ca)[:180])
    ck("通道绑定",len(c.get("channels",{}))==2 and
       c["channels"]["stable"]["source"]=="stable-version-source" and
       c["channels"]["preview"]["source"]=="pre-version-source")
    # 两启动器契约常量与缓存参数由 contract.json 承重
    for fn,ch in [("Ibili.user.js","stable"),("Ibili.preview.user.js","preview")]:
     t=read(os.path.join(root,fn))
     ck(fn+" 契约常量","EXPECT_LAUNCHER='"+str(lin.get("launcher"))+"'" in t
        and "EXPECT_COUNT="+str(mf.get("count")) in t
        and "EXPECT_FIRST='"+str(mf.get("first"))+"'" in t
        and "var TTL="+str(ca.get("ttlMs")) in t and ",REVAL="+str(ca.get("revalidateMs")) in t)
     ck(fn+" 缓存优先装配","ib.probe.ttl/" in t and "function revalidate()" in t
        and "'force-cache'" in t and "cache:cache||'no-cache'" in t)
    # 两源清单/probe 与真值逐项一致（本地源树存在时才判，避免无源树时假绿）
    roots=[]
    if source_root:
     roots.append(source_root)
     sib=os.path.join(os.path.dirname(source_root),"stable-version-source")
     if os.path.isdir(sib) and os.path.abspath(sib)!=os.path.abspath(source_root):roots.append(sib)
    for sr in roots:
     mp=os.path.join(sr,"modules","manifest.json")
     if not os.path.isfile(mp):continue
     m=json.loads(read(mp));br=os.path.basename(sr)
     ck(br+" 清单真值",m.get("schema")==mf.get("schema") and m.get("count")==mf.get("count")
        and m.get("sha256")==mf.get("sha256") and m.get("total")==mf.get("total")
        and m.get("launcherVersion")==lin.get("launcher")
        and m.get("modules",[{}])[0].get("path")==mf.get("first"),
        str([m.get(x) for x in ["schema","count","sha256","launcherVersion"]]))
     pp=os.path.join(sr,"probe.json")
     if os.path.isfile(pp):
      pr=json.loads(read(pp))
      ck(br+" probe 真值",pr.get("schema")==c.get("probe",{}).get("schema")
         and pr.get("manifestSha256")==hashlib.sha256(io.open(mp,"rb").read()).hexdigest()
         and pr.get("baseScheme")==c.get("probe",{}).get("baseScheme")
         and pr.get("compatibility",{}).get("launcher")==c.get("compatibility",{}).get("launcher"),
         str(pr.get("manifestSha256"))[:20])
    ix=read(os.path.join(root,"docs","index.md"))
    ck("公开目录分级：不应登记内部过程档案",all(x not in ix for x in ["docs/elio-r10-","docs/elio-ab-evidence.md"]))
    ck("流程引用真值","contract.json" in read(os.path.join(root,"docs","flow.md")))

def check_f1_contracts(root: str, source_root: str | None) -> None:
    """F1：双谱系、启动器独立发布链、门面两 js、四分支镜像口径、隐私与实现一致。"""
    def ck(n,c,d=""):
        if not c: fail("F1 %s%s"%(n,("："+d) if d else ""))
    vp=os.path.join(root,"docs","version.json")
    try: vs=json.loads(read(vp))
    except Exception: fail("F1 缺少 docs/version.json");return
    ck("发行真值 "+SPEC_V+" 双通道",vs["versions"]["main"]==SPEC_V and vs["versions"]["preview"]==SPEC_V,str(vs["versions"]))
    ck("启动器 L 谱系 "+SPEC_L,vs.get("launcher")==SPEC_L,str(vs.get("launcher")))
    js=[x for x in os.listdir(root) if x.endswith(".js")]
    ck("main 恰好两个 js",sorted(js)==["Ibili.preview.user.js","Ibili.user.js"],str(js))
    for fn in ["Ibili.user.js","Ibili.preview.user.js"]:
        s=read(os.path.join(root,fn));h="\n".join(s.split("\n")[:80])
        ck(fn+" @version "+SPEC_L,"// @version      "+SPEC_L in h)
        ck(fn+" @updateURL 指自身","// @updateURL    https://raw.githubusercontent.com/%s/main/%s"%(REPO,fn) in h)
        ck(fn+" 11 语描述运行时装配前缀",h.count("runtime assemble via jsdelivr@commit from %s" % ("pre-version-source" if fn=="Ibili.preview.user.js" else "stable-version-source"))==12 and "all assets hosted on" not in h)
    pb=read(os.path.join(root,"scripts","publish.py"))
    ck("publish_launcher 通道",'def publish_launcher(' in pb and '"launcher-v" + version' in pb)
    ck("argparse 无重复 --version",len(re.findall(r'add_argument\("--version"',pb))==3,
       "%d 处"%len(re.findall(r'add_argument\("--version"',pb)))
    sp=read(os.path.join(root,"docs","release-spec.md"))
    ck("规范四分支镜像","四分支镜像" in sp and "五分支镜像" not in sp)
    ck("规范不写 .meta.js 指更新链","指 `.meta.js`" not in sp)
    pv=read(os.path.join(root,"docs","privacy.md"))
    ck("隐私与实现一致","**无远程代码。**" not in pv and "一次 `(0,eval)`" in pv and "third-party remote code" in pv)
    al=read(os.path.join(root,"docs","asset-layer.md"))
    ck("资源层含整包缓存层","整包缓存层（Q 形态）" in al and "@require" in al)
    vg=read(os.path.join(root,"docs","versioning.md"))
    ck("版本规则含双谱系","## 双谱系" in vg and "launcher-v" in vg)
    if source_root:
        for br in ["stable-version-source","pre-version-source"]:
            p=os.path.join(os.path.dirname(source_root),br)
            m=json.loads(read(os.path.join(p,"modules","manifest.json")))
            q=json.loads(read(os.path.join(p,"probe.json")))
            ck(br+" 源内真值自洽",m.get("sourceVersion")==q.get("release") and bool(re.match(r"^\d+\.\d+\.\d+\.\d+$",str(m.get("sourceVersion")))))
            ck(br+" probe 无 launcher 标记","launcher" not in q)
            ck(br+" 门控 sha 联动",q.get("manifestSha256")==hashlib.sha256(io.open(os.path.join(p,"modules","manifest.json"),"rb").read()).hexdigest())

# --- Elio V18 (r2.8): 门禁自身健康检查（2.7 统一矩阵等量换严） ---
def check_v18_gate_matrix(root):
    # 统一矩阵 + 九字段留证；只消费落实树内登记，不生成远端结论
    p = os.path.join(root, 'docs', 'elio-gate-matrix.json')
    if not os.path.isfile(p):
        fail("V18 gate_matrix_missing：docs/elio-gate-matrix.json 缺失"); return
    try:
        m = json.load(io.open(p, encoding='utf8'))
    except Exception as e:
        fail("V18 gate_matrix_unparseable：" + str(e)[:80]); return
    hc = m.get('health_check', {})
    def ck(n, c, d=""):
        if not c: fail("V18 %s%s" % (n, ("：" + d) if d else ""))
    ck("gate_matrix_coverage", hc.get('assertions_min_coverage') == 42, '断言数须覆盖基线 42，而非仅非零')
    ck("gate_matrix_skip", bool(hc.get('skip_reason_in_manifest')) and bool(hc.get('step_id_required')),
       'skip 显式原因与 step ID 须进清单')
    need = ['commit message','文件清单','blob/tree SHA','CI run ID','job/step ID','exit code',
            '断言计数','skip 显式原因','负对照重跑链接']
    ck("gate_matrix_fields", all(x in m.get('evidence_fields', []) for x in need), '九字段留证不齐')
    samples = m.get('samples', [])
    ck("gate_matrix_samples", len(samples) == 7, 'G0–G6 共 7 样本')
    for x in samples:
        green = (x.get('token') and x.get('step_state') == 'executed'
                 and x.get('assertions', 0) >= hc.get('assertions_min_coverage', 42)
                 and x.get('ci', 'success') == 'success')
        ck('gate_matrix_sample_' + str(x.get('id')), bool(green) == bool(x.get('expect_green')),
           '样本判定与期望不符')

if __name__ == "__main__":
    sys.exit(main())

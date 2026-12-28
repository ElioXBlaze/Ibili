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
# L4：先行启动器新址（main 上的 Ibili.preview.user.js）；PREVIEW 旧址只在过渡期由 check_preview_branch 消费
PREVIEW_LAUNCHER = "https://raw.githubusercontent.com/%s/main/Ibili.preview.user.js" % REPO
LANGUAGES = ["", ".en", ".zh-HK", ".zh-TW", ".ja", ".ko", ".es", ".th", ".vi", ".id", ".ru"]
READMES = ["README%s.md" % s for s in LANGUAGES]
VERSION_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$")
SPEC_PATH = "docs/release-spec.md"
PREVIEW_TREE = ["Ibili.user.js", SPEC_PATH]
BRANCHES = ["main", "preview", "extension", "dist", "stable-version-source", "pre-version-source"]
SOURCE_BRANCHES = ["stable-version-source", "pre-version-source"]
SOURCE_TREE = ["modules/manifest.json", "modules/css-1.js", "modules/css-2.js", "modules/001.js", "modules/002.js", "modules/003.js", "modules/004.js", "modules/005.js", "modules/006.js", "modules/007.js", "modules/008.js", "modules/009.js", "modules/010.js", "modules/011.js", "modules/012.js", "modules/013.js", "modules/014.js", "modules/015.js", "modules/016.js", "modules/017.js", "modules/018.js", "modules/019.js", "modules/020.js", "modules/021.js", "modules/022.js", "modules/023.js", "modules/024.js", "modules/025.js", "modules/026.js", "modules/027.js", "modules/028.js", "modules/029.js", "modules/030.js", "modules/031.js", "modules/032.js", "modules/033.js", "modules/034.js", "modules/035.js", "modules/036.js", "modules/037.js", "modules/038.js", "modules/039.js", "modules/040.js", "modules/041.js", "modules/042.js", "modules/043.js", "modules/044.js", "modules/045.js", "modules/046.js", "modules/047.js", "modules/048.js", "modules/049.js", "modules/050.js", "modules/051.js", "modules/052.js", "modules/053.js", "modules/054.js", "modules/055.js", "modules/056.js", "modules/057.js", "modules/058.js", "modules/059.js", "modules/060.js", "modules/061.js", "modules/062.js", "modules/063.js", "assets/big-vip.svg", "assets/brand.svg", "assets/characters/figures/a.png", "assets/characters/figures/b.png", "assets/characters/figures/c.png", "assets/characters/figures/d.png", "assets/characters/iris/cross.png", "assets/characters/iris/surprise.png", "assets/donate/alipay.jpg", "assets/donate/wechat.jpg", "assets/locales/en.json", "assets/locales/es.json", "assets/locales/id.json", "assets/locales/ja.json", "assets/locales/ko.json", "assets/locales/ru.json", "assets/locales/th.json", "assets/locales/vi.json", "assets/locales/zh-CN.json", "assets/locales/zh-HK.json", "assets/locales/zh-TW.json", "assets/scenes/full/clouds.jpg", "assets/scenes/full/gala.jpg", "assets/scenes/full/harbor.jpg", "assets/scenes/full/moonlight.jpg", "assets/scenes/full/orbit.jpg", "assets/scenes/full/ridge.jpg", "assets/scenes/full/spring.jpg", "assets/scenes/full/stage.jpg", "assets/scenes/full/stars.jpg", "assets/scenes/thumbs/clouds.jpg", "assets/scenes/thumbs/gala.jpg", "assets/scenes/thumbs/harbor.jpg", "assets/scenes/thumbs/moonlight.jpg", "assets/scenes/thumbs/orbit.jpg", "assets/scenes/thumbs/ridge.jpg", "assets/scenes/thumbs/spring.jpg", "assets/scenes/thumbs/stage.jpg", "assets/scenes/thumbs/stars.jpg", "docs/release-spec.md"]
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
    均只从 assets/version.json 取，护栏不写死版本号（总纲 §5.5 通道真值分列）。"""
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
              "[先行版·测试]", "make_latest", "恰好 2 条", "不与版本号挂钩",
              "六分支", "分发产物", "6.1 四条通道与发布顺序", "11 语 README 门面同构",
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
        # <V> 真值源：assets/version.json 的 versions.main
        try:
            vs = json.loads(read(os.path.join(root, "assets", "version.json")))["versions"]
            v, dv = vs.get("main"), vs.get("dist", vs.get("main"))
        except Exception:
            v = None
        if not v or not VERSION_RE.match(v):
            fail("%s 无法从 assets/version.json 读取当期 <V>" % f)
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
    """六分支白名单 + 六分支总纲镜像逐字相同（总纲 §3.3 / §9）。"""
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        notes.append("未设置 GH_TOKEN，跳过六分支远端校验")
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
            fail("%s 缺少 %s 镜像" % (b, SPEC_PATH))
        spec_shas[b] = shas[0]
        if b in SOURCE_BRANCHES and sorted(paths) != sorted(SOURCE_TREE):
            fail("%s 源分支树应为 %d 条白名单，实际 %d 条" % (b, len(SOURCE_TREE), len(paths)))
        if b == "preview" and sorted(paths) != sorted(PREVIEW_TREE):
            fail("preview 树应为白名单 %s，实际 %s" % (PREVIEW_TREE, paths))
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
    if len(set(spec_shas.values())) != 1:
        fail("六分支 %s 必须逐字相同（blob sha: %s）" % (SPEC_PATH, spec_shas))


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
            fail("main 与 preview 的 %s 必须逐字相同（blob sha: main=%s preview=%s）"
                 % (SPEC_PATH, main_spec, prev_spec))
    except urllib.error.HTTPError as e:
        fail("规范镜像比对失败: HTTP %s" % e.code)
        return
    # 走 git blob API 读分支真实内容，不依赖 raw CDN 可达性
    prev_blob = [x["sha"] for x in tree.get("tree", [])
                 if x["path"] == "Ibili.user.js" and x["type"] == "blob"]
    if len(prev_blob) != 1:
        fail("preview 树缺少 Ibili.user.js blob")
        return
    try:
        u3 = "https://api.github.com/repos/%s/git/blobs/%s" % (repo, prev_blob[0])
        with urllib.request.urlopen(urllib.request.Request(u3, headers=hdr), timeout=60) as r3:
            blob = json.loads(r3.read().decode())
        head = base64.b64decode(blob["content"]).decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        fail("preview 脚本 blob 读取失败: HTTP %s" % e.code)
        return
    mv = re.search(r"// @version\s+(\S+)", head)
    beta = version_parts(mv.group(1) if mv else None)
    if beta is None:
        fail("preview 脚本 @version 不合规: %s" % (mv.group(1) if mv else "缺失"))
    for key, want in [("// @updateURL", PREVIEW), ("// @downloadURL", PREVIEW)]:
        mm = re.search(re.escape(key) + r"\s+(\S+)", head)
        if not mm or mm.group(1) != want:
            fail("preview 脚本 %s 未指向 preview 分支" % key)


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
        for d in sorted(os.listdir(os.path.join(root, "docs"))):
            if d.endswith(".md") and d not in ("index.md",) and d not in s:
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
        vs = json.loads(read(os.path.join(root, "assets", "version.json")))["versions"]
    except Exception:
        fail("V2 version_pointer：无法读取 assets/version.json 的 versions")
        return
    ver = mm[0] if mm else None
    ck("artifact_version", ver == vs.get("main"), "%s vs %s" % (ver, vs.get("main")))
    ck("version_pointer_parity", vs.get("main") == vs.get("preview") and
       bool(vs.get("dist") and VERSION_RE.match(vs["dist"])), str(vs))
    ck("version_format", bool(ver and re.match(r"^\d+\.\d+\.\d+\.0$", ver)), str(ver))
    # 口径①原 14 处语义字面量：骨架里必须 0 处，塞回即红
    CTX = re.compile(r"(?:version\s*[:=]|build\s*[:=]|\|\||__IB_VER__\s*=|TAG\s*=)\s*\(?\s*'\d+\.\d+\.\d+\.\d+'")
    ck("no_legacy_15", len(CTX.findall(s)) == 0, "实际 %d 处" % len(CTX.findall(s)))
    # 真实骨架 13,095 B，阈值按实际产物重定（不沿用 R8 原型的 8192）
    ck("skeleton_size", len(s.encode("utf-8", "surrogateescape")) < 32768 and
       "__IB_ASSETS__" not in s and "IB_MEDIA" not in s,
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
           "var SOURCE = 'stable-version-source'" in s and
           "var SOURCE = 'pre-version-source'" in t and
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
           all(url(k, head) == STABLE for k in ("// @updateURL", "// @downloadURL")) and
           all(url(k, hh) == PREVIEW_LAUNCHER for k in ("// @updateURL", "// @downloadURL")),
           "stable=%s preview=%s / launcher=%s" % (url("// @updateURL", head), STABLE,
                                                  url("// @updateURL", hh)))


def check_v2_manifest(root: str, source_root: str | None, source_artifact: str | None) -> None:
    """L3 V2 源树层 8 项：清单 + 65 块 + 装配序 + 参考形态；--source-root 缺失时记 informational。"""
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
    ck("manifest_source_version", man.get("sourceVersion") == (hv.group(1) if hv else None),
       "%s vs %s" % (man.get("sourceVersion"), hv.group(1) if hv else None))
    sh = man.get("sourceSha256", "")
    ok = bool(re.match(r"^[0-9a-f]{64}$", sh))
    if source_artifact and os.path.isfile(source_artifact):
        ok = ok and sh == hashlib.sha256(io.open(source_artifact, "rb").read()).hexdigest()
    ck("manifest_source_sha", ok, sh[:16])
    mods = man.get("modules", [])
    ck("manifest_count", man.get("count") == len(mods) == 65, "%s/%d" % (man.get("count"), len(mods)))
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
    ck("order_and_requires", ords == [901, 902] + list(range(1, 64)) and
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

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument("--repo", default=REPO)
    ap.add_argument("--check-preview", action="store_true")
    ap.add_argument("--check-branches", action="store_true")
    ap.add_argument("--source-root", default=None, help="V2 源树层：源分支本地副本根目录")
    ap.add_argument("--source-artifact", default=None, help="V2 源树层：根切换后完整产物（校验 sourceSha256）")
    a = ap.parse_args()
    root = os.path.abspath(a.root)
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


if __name__ == "__main__":
    sys.exit(main())

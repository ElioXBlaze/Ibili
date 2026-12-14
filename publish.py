# -*- coding: utf-8 -*-
"""dist 分支专用发布器：让分发产物版的 Release 与 tag 落在 dist 分支上。

version        X.Y.Z.0   第 4 位 0=正式版；dist 只收正式版
tag_name       dist-vX.Y.Z.0
name           [分发版] Ibili X.Y.Z.0
asset          恰好 2 个：Ibili-<V>-Extension-Store.zip、Ibili-<V>.crx
make_latest    false

与 main/scripts/publish.py 的关键区别：那份把 target_commitish 写死为
sha_of("main")；本脚本取 refs/heads/dist 的 HEAD，保证 tag 落在 dist 分支历史。

发布后附件永久锁定，补传必失败；已发布过的 tag_name 永远不能复用。
"""
import argparse, json, os, re, struct, sys, urllib.request, urllib.error, zipfile, io, hashlib

API = "https://api.github.com"
REPO = os.environ.get("GITHUB_REPOSITORY", "ElioXBlaze/Ibili")
BRANCH = "dist"
SEMVER = re.compile(r"^\d+\.\d+\.\d+\.0$")
TAG_PREFIX = "dist-v"
ZIP_RE = re.compile(r"^Ibili-(\d+\.\d+\.\d+\.0)-Extension-Store\.zip$")
CRX_RE = re.compile(r"^Ibili-(\d+\.\d+\.\d+\.0)\.crx$")


def token() -> str:
    t = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not t:
        sys.exit("缺少 GH_TOKEN / GITHUB_TOKEN（需要 contents: write）")
    return t


def req(method: str, url: str, payload=None, raw: bytes | None = None,
        content_type: str = "application/json"):
    headers = {"Authorization": "Bearer " + token(),
               "Accept": "application/vnd.github+json",
               "User-Agent": "Ibili-dist-publisher",
               "X-GitHub-Api-Version": "2022-11-28"}
    data = None
    if raw is not None:
        data = raw; headers["Content-Type"] = content_type
    elif payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf8")
        headers["Content-Type"] = "application/json"
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=180) as x:
            body = x.read()
            return x.status, (json.loads(body or b"{}") if body else {})
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf8", "ignore")[:400]
    except Exception as e:
        return -1, repr(e)


def die(status, body, what):
    sys.exit("%s 失败: HTTP %s %s" % (what, status, str(body)[:400]))


def check_version(version: str) -> None:
    if not SEMVER.match(version):
        sys.exit("dist 只接受 X.Y.Z.0 正式版；测试版 X.Y.Z.N (N>=1) 留在 preview")


def branch_head() -> str:
    """分发产物 tag 必须指向 dist 分支 HEAD，而不是 main / extension。"""
    st, d = req("GET", "%s/repos/%s/git/ref/heads/%s" % (API, REPO, BRANCH))
    if st != 200:
        die(st, d, "查询 dist 分支 HEAD")
    return d["object"]["sha"]


def existing_tag_sha(tag: str) -> str | None:
    st, d = req("GET", "%s/repos/%s/git/ref/tags/%s" % (API, REPO, tag))
    if st == 404:
        return None
    if st != 200:
        die(st, d, "查询 tag")
    return d["object"]["sha"]


def check_name_free(tag: str) -> None:
    """immutable releases 会永久保留已发布过的 tag_name。"""
    st, _ = req("GET", "%s/repos/%s/releases/tags/%s" % (API, REPO, tag))
    if st == 200:
        sys.exit("tag_name %s 已有 Release；不可变发布下不能复用，请递增版本号" % tag)
    if st != 404:
        sys.exit("预检 tag_name 占用失败: HTTP %s" % st)


def make_tag_only(tag: str, sha: str) -> None:
    if existing_tag_sha(tag):
        sys.exit("tag %s 已存在；如需发 Release 请改用默认模式或 --use-existing-tag" % tag)
    check_name_free(tag)
    st, d = req("POST", "%s/repos/%s/git/refs" % (API, REPO),
                {"ref": "refs/tags/" + tag, "sha": sha})
    if st not in (200, 201):
        die(st, d, "创建 tag")
    print("tag %s -> %s（%s 分支 HEAD）已创建" % (tag, sha[:12], BRANCH))


def crx_inner_zip(crx: bytes) -> bytes:
    if crx[:4] != b"Cr24":
        sys.exit("CRX 魔数不是 Cr24")
    ver, hlen = struct.unpack("<II", crx[4:12])
    if ver != 3:
        sys.exit("不是 CRX3（version=%s）" % ver)
    return crx[12 + hlen:]


def validate_assets(version: str) -> dict:
    """恰好 2 个附件；三者版本号一致；crx 内嵌 zip 与 zip 附件逐字节一致。"""
    zip_name = "Ibili-%s-Extension-Store.zip" % version
    crx_name = "Ibili-%s.crx" % version
    for name, rx in [(zip_name, ZIP_RE), (crx_name, CRX_RE)]:
        if not os.path.exists(name):
            sys.exit("找不到附件: " + name)
        m = rx.match(os.path.basename(name))
        if not m or m.group(1) != version:
            sys.exit("附件名 %s 与 --version %s 不一致" % (name, version))
    zb = open(zip_name, "rb").read()
    cb = open(crx_name, "rb").read()
    inner = crx_inner_zip(cb)
    if inner != zb:
        sys.exit("CRX 内嵌 zip 与 %s 不是逐字节一致" % zip_name)
    try:
        with zipfile.ZipFile(io.BytesIO(zb)) as zf:
            if "manifest.json" not in zf.namelist():
                sys.exit("zip 根目录缺少 manifest.json")
            mf = json.loads(zf.read("manifest.json"))
    except (zipfile.BadZipFile, json.JSONDecodeError) as e:
        sys.exit("zip / manifest.json 无法解析: %s" % e)
    if mf.get("version") != version:
        sys.exit("zip 内 manifest.version=%s 与 --version %s 不一致"
                 % (mf.get("version"), version))
    # 核对记录（不进附件）
    if os.path.exists("crx-info.json"):
        info = json.load(open("crx-info.json", encoding="utf8"))
        if info.get("version") != version:
            sys.exit("crx-info.json 版本号不一致")
        if info.get("crxSha256") != hashlib.sha256(cb).hexdigest():
            sys.exit("crx-info.json 的 crxSha256 与实际 CRX 不一致")
        if info.get("zipSha256") != hashlib.sha256(zb).hexdigest():
            sys.exit("crx-info.json 的 zipSha256 与实际 zip 不一致")
        print("crxId=%s 公钥sha256=%s" % (info.get("crxId"), info.get("publicKeySha256")))
    return {zip_name: zb, crx_name: cb}


def publish(version: str, title: str, notes: str, use_existing_tag: bool) -> None:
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

    assets = validate_assets(version)
    body = notes or ("Chromium MV3 分发产物 %s：商店上传 zip 与自签名 CRX3 侧载包各 1 份，\n"
                     "CRX 内嵌 zip 与商店 zip 逐字节一致。与 extension-v%s 同源同版本。" % (version, version))
    st, rel = req("POST", "%s/repos/%s/releases" % (API, REPO), {
        "tag_name": tag,
        "target_commitish": sha,          # ← dist 分支，不是 main / extension
        "name": "[分发版] Ibili %s" % version,
        "body": body, "draft": True, "prerelease": False,
    })
    if st not in (200, 201):
        die(st, rel, "建 draft（若提示 tag_name was used by an immutable release，说明该名字已被永久占用）")
    rid = rel["id"]
    print("draft 已建 id=%s tag=%s target=%s" % (rid, tag, sha[:12]))
    try:
        for name, payload in assets.items():
            st, a = req("POST", rel["upload_url"].split("{")[0] + "?name=" + name,
                        raw=payload, content_type="application/zip" if name.endswith(".zip") else "application/x-chrome-extension")
            if st not in (200, 201):
                die(st, a, "上传附件 " + name)
            print("附件 %s %d B 已上传" % (name, len(payload)))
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
    ap.add_argument("--title", default="分发产物")
    ap.add_argument("--notes", default="")
    ap.add_argument("--tag-only", action="store_true")
    ap.add_argument("--use-existing-tag", action="store_true")
    a = ap.parse_args()
    check_version(a.version)
    if a.tag_only:
        if a.use_existing_tag:
            sys.exit("--tag-only 不能与 --use-existing-tag 同用")
        make_tag_only(TAG_PREFIX + a.version, branch_head())
    else:
        publish(a.version, a.title, a.notes, a.use_existing_tag)
    return 0


if __name__ == "__main__":
    sys.exit(main())

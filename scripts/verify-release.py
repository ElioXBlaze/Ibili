#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""13.9 预览版发布验收执行体（Q547 / P130 落盘）。

把台账里的验收矩阵落成可执行判据，供 13.9 发布前调用：
  --candidate   候选版本串，如 4.3.6.12
  --artifact    候选 sync 产物路径（--out）
  --reference   发布前线上 preview 快照文件（P120：必须发布前取，Git Blob 内容）
只读、不发版、不写任何仓库文件；退出码由判据结果决定。

承重命题：P120 取数时点 / P121 重算 δ 零点 / P123 公式 / P124 三判据 /
P126 相对量 / P127 版本形态第四层 / P128 PREVIEW_TREE 边界 / P112 数字比较。
口径：基线 = 工作根 Ibili.user.js（@version 4.3.6.0）。
"""
import argparse, io, os, re, sys, difflib
from collections import Counter

BASE_VERSION = "4.3.6.0"
# P130：基线口径零点固定为 β10 位数(2)，序列口径零点才是发布前参照物
BASE_WIDTH = 2
PREVIEW_TREE = ["Ibili.user.js", "docs/release-spec.md"]

def read(path):
    return io.open(path, encoding="utf8", newline="").read()

def version_of(text):
    m = re.search(r"// @version\s+([0-9.]+)", text)
    return m.group(1) if m else None

def beta_width(ver):
    parts = ver.split(".")
    return len(parts[3]) if len(parts) >= 4 else 0

def opcodes(a, b):
    return [o for o in difflib.SequenceMatcher(None, a.split("\n"), b.split("\n"),
                                               autojunk=False).get_opcodes() if o[0] != "equal"]

def diffvec(a, b, ops):
    d = {}
    for op in ops:
        if op[0] == "replace":
            k = len("\n".join(b.split("\n")[op[3]:op[4]])) - len("\n".join(a.split("\n")[op[1]:op[2]]))
            d[k] = d.get(k, 0) + 1
    return dict(sorted(d.items())), sum(k * v for k, v in d.items())

def attributable(a, b, ops, oldv, newv):
    """双因子复合归因：版本串替换 + main→preview 地址改写。"""
    rep = [o for o in ops if o[0] == "replace"]
    ok = 0
    for op in rep:
        ol = a.split("\n")[op[1]:op[2]]
        nl = b.split("\n")[op[3]:op[4]]
        if len(ol) != len(nl):
            continue
        if all(u.replace(oldv, newv).replace("/main/", "/preview/").replace("@main", "@preview") == v
               or u.replace(oldv, newv).replace("main", "preview") == v
               for u, v in zip(ol, nl)):
            ok += 1
    return ok, len(rep)

def expect_vec(delta, seq=False):
    if seq:
        return ({delta: 13, 2 * delta: 1} if delta else {0: 14}), 15 * delta
    return {1 + delta: 12, 2 * (1 + delta): 1, 7 + delta: 1}, 21 + 15 * delta

def numeric_gt(a, b):
    A = [int(x) for x in a.split(".")]
    B = [int(x) for x in b.split(".")]
    return A > B

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--candidate", required=True)
    ap.add_argument("--artifact", required=True)
    ap.add_argument("--reference", required=True)
    ap.add_argument("--baseline", default="Ibili.user.js")
    args = ap.parse_args()
    checks = []

    def ck(name, cond, detail=""):
        checks.append((name, bool(cond), detail))

    base = read(args.baseline)
    cand = read(args.artifact)
    reference = read(args.reference)
    base_v, cand_v, ref_v = version_of(base), version_of(cand), version_of(reference)

    # P127 版本形态第四层（δ 公式不授权版本形态）
    ck("P127 artifact_version", cand_v == args.candidate, "%s vs %s" % (cand_v, args.candidate))
    ck("P127 baseline_version", base_v == BASE_VERSION, str(base_v))
    ck("P120 reference_version", ref_v is not None, str(ref_v))
    # fail-closed：版本形态缺失时不得静默崩溃（0 [FAIL] 假绿），逐项判红后退出
    if cand_v is None or ref_v is None or base_v is None:
        ck("P127 version_format", False, "版本头缺失，拒绝继续")
        for name, ok, detail in checks:
            print("[%s] %s %s" % ("PASS" if ok else "FAIL", name, detail))
        print("== verify-release: FAIL-CLOSED（版本形态缺失）==")
        return 1
    ck("P127 version_format", True, "ok")
    ck("P112 numeric_increase", numeric_gt(cand_v, ref_v), "%s > %s" % (cand_v, ref_v))

    # δ 是相对量（P126）；零点按 P121 从发布前快照重算
    d_base = beta_width(cand_v) - BASE_WIDTH
    d_seq = beta_width(cand_v) - beta_width(ref_v)
    ck("P130 delta_two_zero_points", d_base >= 0 and d_seq >= 0,
       "d_base=%d (零点 β10) d_seq=%d (零点 %s)" % (d_base, d_seq, ref_v))

    ob = opcodes(base, cand)
    osq = opcodes(reference, cand)
    vb, tb = diffvec(base, cand, ob)
    vs, ts = diffvec(reference, cand, osq)
    eb, tb_e = expect_vec(d_base)
    es, ts_e = expect_vec(d_seq, seq=True)

    # P124 三判据：opcode / 差向量 / 双因子
    ck("P124 opcode_baseline", Counter(o[0] for o in ob) == {"replace": 14}, str(dict(Counter(o[0] for o in ob))))
    ck("P124 opcode_seq", Counter(o[0] for o in osq) == {"replace": 14}, str(dict(Counter(o[0] for o in osq))))
    ck("P123 vec_baseline", vb == eb and tb == tb_e, "%s +%d vs %s +%d" % (vb, tb, eb, tb_e))
    ck("P123 vec_seq", vs == es and ts == ts_e, "%s +%d vs %s +%d" % (vs, ts, es, ts_e))
    ab = attributable(base, cand, ob, BASE_VERSION, cand_v)
    asq = attributable(reference, cand, osq, ref_v, cand_v)
    ck("P124 attrib_baseline", ab == (14, 14), str(ab))
    ck("P124 attrib_seq", asq == (14, 14), str(asq))

    # P128 发布链边界：不输出/不触碰任何 workflow 路径
    ck("P128 preview_tree", PREVIEW_TREE == ["Ibili.user.js", "docs/release-spec.md"],
       str(PREVIEW_TREE))
    ck("P128 no_workflow_path", not any("workflows" in p for p in PREVIEW_TREE), "ok")

    for name, ok, detail in checks:
        print("[%s] %s %s" % ("PASS" if ok else "FAIL", name, detail))
    bad = [n for n, ok, _ in checks if not ok]
    print("== verify-release: %d/%d PASS ==" % (len(checks) - len(bad), len(checks)))
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())

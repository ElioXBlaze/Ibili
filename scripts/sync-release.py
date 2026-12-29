#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""M5 发行版真值同步：只推两源清单 sourceVersion / probe.release，联动三层门控 sha。

双谱系（§12.2）：启动器 @version 属 L 谱系，本工具一字不动；.meta.js 不动。
用法： python3 scripts/sync-release.py 4.4.0.0 --src-root <两源父目录> --from 4.3.8.0
"""
import argparse,io,json,os,re,sys,hashlib
sha=lambda b:hashlib.sha256(b).hexdigest()
VERSION_RE=re.compile(r'^\d+\.\d+\.\d+\.\d+$')
BR=['stable-version-source','pre-version-source']
ap=argparse.ArgumentParser();ap.add_argument('version');ap.add_argument('--src-root',required=True)
ap.add_argument('--from',dest='old',required=True);a=ap.parse_args()
if not VERSION_RE.match(a.version) or not VERSION_RE.match(a.old):sys.exit('版本号不合规')
assert tuple(map(int,a.version.split('.')))>tuple(map(int,a.old.split('.'))),'必须严格升序'
touched=[]
for br in BR:
 mp=os.path.join(a.src_root,br,'modules','manifest.json');pp=os.path.join(a.src_root,br,'probe.json')
 man=json.load(io.open(mp,encoding='utf8'));pro=json.load(io.open(pp,encoding='utf8'))
 if man.get('sourceVersion')!=a.old or pro.get('release')!=a.old:
  sys.exit('%s 源态不符（应为 %s，同步中止）'%(br,a.old))
 if pro.get('manifestSha256')!=sha(io.open(mp,'rb').read()):
  sys.exit('%s probe.manifestSha256 与清单文件不符（同步中止）'%br)
 old_recon=(man.get('sha256'),man.get('sourceSha256'),man.get('count'))
 man['sourceVersion']=a.version
 io.open(mp,'w',encoding='utf8',newline='').write(json.dumps(man,ensure_ascii=False,indent=1)+'\n')
 pro['release']=a.version
 pro['manifestSha256']=sha(io.open(mp,'rb').read())   # 三层门控联动，缺此步静默比对层判空
 io.open(pp,'w',encoding='utf8',newline='').write(json.dumps(pro,ensure_ascii=False,indent=1)+'\n')
 assert (man.get('sha256'),man.get('sourceSha256'),man.get('count'))==old_recon
 touched += [mp,pp]
print('同步 %s → %s：两源清单 + 两源 probe（4 文件）；重组 sha / count / 两块 sha 不动；'
      '启动器 @version 与 .meta.js 零变化；probe.manifestSha256 已联动重算'%(a.old,a.version))

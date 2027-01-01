#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""10.9 落地二：交付清单接评定材料 —— 能验层 / 不能验层 分账。
口径：每条判定写「指标+阈值+比较方式」，结果只取 通过 / 不通过 / 证据缺失 三选一；
证据缺失不视为通过；不代签放行。能验层来自可复核的原始产物，不能验层显式列缺口。"""
from __future__ import annotations
import argparse,io,json,os,sys,time
V_PASS,V_FAIL,V_MISS='通过','不通过','证据缺失'
def row(gate,criteria,measured,verdict,evidence,layer):
 return {'layer':layer,'gate':gate,'criteria':criteria,'measured':str(measured),
         'verdict':verdict,'evidence':evidence}
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--verify',default='');ap.add_argument('--build-log',default='')
 ap.add_argument('--contract-ci',default='');ap.add_argument('--effective',default='')
 ap.add_argument('--out',required=True);ap.add_argument('--summary',default='')
 ap.add_argument('--ci',action='store_true');a=ap.parse_args()
 def load(p):
  if p and os.path.isfile(p):
   try:return json.load(io.open(p,encoding='utf8'))
   except Exception:return {}
  return {}
 v=load(a.verify);cc=load(a.contract_ci);ef=load(a.effective)
 b={}
 if a.build_log and os.path.isfile(a.build_log):
  try:b=json.loads(io.open(a.build_log,encoding='utf8').read().strip().splitlines()[-1])
  except Exception:b={}
 ver=[]
 # 1 验包同真值
 checks=v.get('checks') or []
 bad=[x for x in checks if not x.get('pass')]
 ver.append(row('扩展包逐段/拼串同真值校验',
   '验包逐项 PASS 数 == 总项数 且 FAIL 数 == 0',
   '%s/%s（FAIL %d）'%(v.get('pass'),v.get('total'),len(bad)),
   (V_PASS if v.get('total') and not bad and v.get('verdict','').startswith('PASS') else (V_MISS if not v else V_FAIL)),
   a.verify or '未提供','能验层'))
 # 2 清单结构门控旧字节停装
 cs=cc.get('cases') or []
 n1=next((x for x in cs if x['tag']=='N1_old19'),None)
 n2=next((x for x in cs if x['tag']=='N2_schema_only'),None)
 ok=bool(n1 and n2 and n1.get('verdict')=='PASS' and n2.get('verdict')=='PASS')
 ver.append(row('清单结构门控旧字节停装',
   'N1/N2 两态 verdict == PASS（phase==incompatible 且可见提示、无装配）',
   'N1=%s N2=%s'%(n1.get('verdict') if n1 else '无',n2.get('verdict') if n2 else '无'),
   V_PASS if ok else (V_MISS if not cs else V_FAIL),a.contract_ci or '未提供','能验层'))
 # 3 生效态多时点复验
 es=(ef.get('samples') or [])
 stable_es=[x for x in es if x.get('stable')]
 agree=[x for x in stable_es if x.get('agree')]
 ver.append(row('生效态与 computed 一致',
   '二次一致性校验后：effective 与 backdrop-filter 一致的稳定样本数 == 稳定样本总数 且 > 0',
   '%d/%d（总采样 %d）'%(len(agree),len(stable_es),len(es)),
   (V_PASS if stable_es and len(agree)==len(stable_es) else (V_MISS if not es else V_FAIL)),
   a.effective or '未提供','能验层'))
 # 4 候选包现场构建
 ver.append(row('候选包现场重建',
   'segments == 27 且 glassTargets == 12 且 jsCount == 29',
   'segments=%s targets=%s js=%s'%(b.get('segments'),b.get('glassTargets'),b.get('jsCount')),
   (V_PASS if b.get('segments')==27 and b.get('glassTargets')==12 and b.get('jsCount')==29
    else (V_MISS if not b else V_FAIL)),a.build_log or '未提供','能验层'))
 non=[
  ('运行时完整性防护','MV3 解包加载无 SRI；本门禁只在安装/交付前离线校验，不覆盖运行时篡改'),
  ('商店安装版签名承重','由 Chrome 侧完整性哈希与 CRX3 签名承重，本仓库不验签'),
  ('真机渲染与人工验收','真 B 站多端渲染、iOS Safari + Stay 真机、人工外观验收未在本批次归档'),
  ('Job Summary 面板正文回读','面板由 runner 原生渲染，正文不通过 API 回读，只登记步骤结论'),
  ('三启动器两源最终交付','extension / dist / tag / Release 仍等评定轮，非本次门禁范围'),
 ]
 nonrows=[row(g,'需人工或外部系统提供可独立复核的原始记录','无',V_MISS,'未归档','不能验层') for g,_ in non]
 notes=dict(non)
 allrows=ver+nonrows
 npass=sum(1 for x in ver if x['verdict']==V_PASS)
 nfail=sum(1 for x in ver if x['verdict']==V_FAIL)
 nmiss=sum(1 for x in ver if x['verdict']==V_MISS)
 rep={'tool':'elio.assess-evidence.v1','t0':time.time(),'rows':allrows,
      'verifiable':{'total':len(ver),'pass':npass,'fail':nfail,'missing':nmiss},
      'nonVerifiable':{'total':len(nonrows),'verdict':V_MISS,'notes':notes},
      'verdict':'可评定' if npass==len(ver) else '待补证据',
      'signoff':'不代签放行'}
 io.open(a.out,'w',encoding='utf8').write(json.dumps(rep,ensure_ascii=False,indent=2))
 md=['### 埃利奥 10.9 评定材料 · 能验层 / 不能验层 分账','',
     '| 层 | 门禁项 | 通过条件（指标+阈值+比较方式） | 实测 | 判定 |',
     '| --- | --- | --- | --- | --- |']
 for x in allrows:
  md.append('| %s | %s | %s | %s | %s |'%(x['layer'],x['gate'],x['criteria'],x['measured'],x['verdict']))
 md+=['','**分账结论**：能验层 %d/%d 通过、%d 不通过、%d 证据缺失；不能验层 %d 项全部记为证据缺失。'%
      (npass,len(ver),nfail,nmiss,len(nonrows)),
      '**口径**：证据缺失不视为通过；本表只做证据分账，不代签放行。']
 if a.summary:
  io.open(a.summary,'a',encoding='utf8').write('\n'.join(md)+'\n')
 for x in allrows:print('[%s] %s · %s · %s'%(x['verdict'],x['layer'],x['gate'],x['measured']))
 print('分账结论：%s（能验层 %d/%d 通过）'%(rep['verdict'],npass,len(ver)))
 if a.ci:
  print('::notice::[ASSESS] %s 能验层=%d/%d 证据缺失=%d 不能验层=%d'%(rep['verdict'],npass,len(ver),nmiss,len(nonrows)))
  for x in ver:
   if x['verdict']==V_FAIL:print('::error::[ASSESS] '+x['gate']+' · '+x['measured'])
 return 1 if nfail else 0
if __name__=='__main__':sys.exit(main())

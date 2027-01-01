#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""10.10 评定轮逐项核对：把 10.9 的能验层/不能验层分账升级成评定条目。
口径：门禁结论只取 放行 / 有条件放行 / 阻断；证据缺失不视为通过；
风险接受必须带 理由 + 责任主体 + 复查时点（否则自动降级为缺口未闭环）；
阻断级缺口未闭环且无例外批准记录 -> 阻断（不放行）。
角色分开：本工具只做「逐项核对 + 结论记录」，不代签放行、不倒填时间、不伪造审批。"""
from __future__ import annotations
import argparse,io,json,os,sys,time
V_PASS='通过'
DISP_ACCEPT='风险接受'
DISP_GAP='缺口未闭环'
DISP_VERIFIED='已核验'
VERDICT_BLOCK='阻断（不放行）'
VERDICT_COND='有条件放行'
VERDICT_GO='放行'
TAG='[ASSESSREVIEW]'

# 不能验层处置矩阵：理由 / 责任主体 / 复查时点 三要素齐全才算风险接受。
# 缺任一要素自动降级 DISP_GAP，防「例外被默认为常态」。
DISPOSITIONS={
 '运行时完整性防护':(DISP_ACCEPT,
   'MV3 解包加载无 SRI；运行时篡改由浏览器侧完整性机制承重，本仓库门禁只覆盖安装/交付前离线同真值校验',
   '浏览器侧完整性机制（外部系统）','下一次载体或加载方式变更时复核','非阻断边界'),
 '商店安装版签名承重':(DISP_ACCEPT,
   '商店安装版由 Chrome 侧完整性哈希与 CRX3 签名承重，本仓库不验签、不持有商店签名材料',
   '商店审核与签名体系（外部系统）','提交商店或签名策略变更时复核','非阻断边界'),
 'Job Summary 面板正文回读':(DISP_ACCEPT,
   '面板由 runner 原生渲染、正文不通过 API 回读；本轮只登记步骤结论与 runner annotation',
   'GitHub Actions runner（平台侧）','平台开放回读端点或渲染口径变更时复核','非阻断边界'),
 '真机渲染与人工验收':(DISP_GAP,
   '真 B 站多端渲染、iOS Safari + Stay 真机、人工外观验收未归档；页面文本快照不构成渲染验收',
   '评定轮人工验收负责人','待评定轮排期','阻断项'),
 '三启动器两源最终交付':(DISP_GAP,
   'extension / dist / tag / Release 与三启动器两源最终交付仍等评定轮说可以',
   '发布负责人','待评定轮说可以','阻断项'),
}

# 用户提供的外部可见材料：逐条标注「能支撑 / 不能支撑」，与门禁条件逐条对应。
# 材料是文本快照，不是真机渲染验收、不是审批签署，不冒充放行证据。
MATERIALS=[
 ('www.bilibili.com 主站快照','www.bilibili.com','能支撑主站文本形态与「该内容被AdBlock类插件屏蔽」提示存在','不能支撑真机渲染、人工外观验收或播放增强功能验收'),
 ('m.bilibili.com 移动域快照','m.bilibili.com','能支撑移动域文本形态与部分功能口径','不能支撑桌面版功能齐备性；README 明确 m 站只能用到部分功能'),
 ('t.bilibili.com 动态页快照','t.bilibili.com','能支撑动态页文本形态与热门动态内容','不能支撑「原版动态」组件的真机行为验收'),
 ('视频不存在页快照','www.bilibili.com/video/BV1N81xzmEbY/','能支撑异常页文本形态与自动跳转口径','不能支撑播放页功能、无水印直链或截帧验收'),
 ('Ibili 仓库主页与 README','github.com/ElioXBlaze/Ibili','能支撑现行功能口径、安装章、双通道订阅地址与现行口径登记','不能支撑扩展包真机加载、商店签名或放行审批'),
 ('BewlyBewly 归档页','github.com/BewlyBewly/BewlyBewly','能支撑同类生态位与竞品状态（已归档 v0.41.1 FAREWELL）','不能支撑本项目质量结论或兼容性验收'),
 ('Bilibili-Evolved 仓库页','github.com/the1812/Bilibili-Evolved','能支撑同类脚本生态位与安装形态对照','不能支撑本项目质量结论'),
 ('灵羊文化站点','www.hdslb.com','能支撑站点关联主体信息存在','不能支撑放行审批或验收结论'),
 ('Ibili 支持与反馈 QQ 群','qun.qq.com','能支撑支持与反馈渠道存在（7 人 / 群号 1134860332）','不能支撑放行审批、签署或真机验收'),
]

def row(gate,layer,judgement,evidence,disposition,reason,owner,review_at,blocking,note):
 return {'gate':gate,'layer':layer,'judgement':judgement,'evidence':evidence,
         'disposition':disposition,'reason':reason,'owner':owner,'reviewAt':review_at,
         'blocking':blocking,'note':note}

def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--assess',required=True,help='10.9 的 assess-evidence.py 输出')
 ap.add_argument('--out',required=True);ap.add_argument('--summary',default='')
 ap.add_argument('--ci',action='store_true');a=ap.parse_args()
 d=json.load(io.open(a.assess,encoding='utf8')) if os.path.isfile(a.assess) else {}
 rows=[]
 # ① 能验层：逐项核对判定与证据位置，只有 verdict==通过 且 evidence 非空才算已核验
 for x in (d.get('rows') or []):
  if x.get('layer')!='能验层':continue
  ok=(x.get('verdict')==V_PASS and bool(x.get('evidence')))
  rows.append(row(x.get('gate'),'能验层',x.get('verdict'),x.get('evidence'),
   DISP_VERIFIED if ok else DISP_GAP,
   '判据为可计算条件：'+str(x.get('criteria')),
   '证据提供者','本批次已归档' if ok else '待补证据',not ok,
   '实测：'+str(x.get('measured'))))
 # ② 不能验层：按处置矩阵逐项给结论，三要素不齐自动降级
 declared=set((d.get('nonVerifiable') or {}).get('notes',{}).keys())
 for x in (d.get('rows') or []):
  if x.get('layer')!='不能验层':continue
  gate=x.get('gate')
  disp,reason,owner,review_at,note=DISPOSITIONS.get(gate,(DISP_GAP,'未登记处置矩阵','待指定','待指定','阻断项'))
  # 风险接受三要素硬校验：理由 / 责任主体 / 复查时点，缺一即降级为缺口
  if disp==DISP_ACCEPT and (not reason or not owner or not review_at):
   disp,reason,note=DISP_GAP,'风险接受三要素不齐，自动降级为缺口未闭环','阻断项'
  rows.append(row(gate,'不能验层',x.get('verdict'),x.get('evidence') or '未归档',
   disp,reason,owner,review_at,disp==DISP_GAP,note))
 # 处置矩阵里声明了但分账里没出现的项：补全，防漏项
 for gate,tup in DISPOSITIONS.items():
  if gate in declared or any(r['gate']==gate for r in rows):continue
  disp,reason,owner,review_at,note=tup
  rows.append(row(gate,'不能验层','证据缺失','未归档',disp,reason,owner,review_at,
                  disp==DISP_GAP,note+'（矩阵补登）'))
 gaps=[r for r in rows if r['disposition']==DISP_GAP]
 accepts=[r for r in rows if r['disposition']==DISP_ACCEPT]
 verified=[r for r in rows if r['disposition']==DISP_VERIFIED]
 blocking=[r for r in gaps if r['blocking']]
 # 结论：阻断级缺口未闭环且无例外批准记录 -> 阻断（不放行）；脚本不持有例外批准记录
 exception_approval=None
 if blocking:verdict=VERDICT_BLOCK
 elif gaps:verdict=VERDICT_COND
 else:verdict=VERDICT_GO
 rep={'tool':'elio.assess-review.v1','round':'10.10 评定轮','t0':time.time(),
  'releaseScope':{'channel':'main + 双通道登记','build':'2.0.1.0 / 源 4.4.0.0',
    'segments':27,'manifest':'ib.modules.elio.v4','artifact':'候选扩展包现场重建'},
  'roles':{'标准制定者':'仓库门禁判据（validate-repo.py）',
           '证据提供者':'CI 各 dispatch 步骤产物',
           '逐项核对':'assess-review.py（本工具）',
           '放行审批者':'未指定（评定轮不代签）'},
  'rows':rows,'materials':[{'name':n,'source':s,'supports':sup,'notSupports':ns}
                            for n,s,sup,ns in MATERIALS],
  'counts':{'verified':len(verified),'riskAccepted':len(accepts),
            'gaps':len(gaps),'blocking':len(blocking)},
  'verdict':verdict,'exceptionApproval':exception_approval,
  'signoff':'未签署（不代签）','approver':None,
  'reviewTime':time.strftime('%Y-%m-%d %H:%M:%S',time.gmtime()),
  'notes':'不倒填时间、不伪造签字、不代签审批；页面文本快照不冒充真机渲染验收。'}
 io.open(a.out,'w',encoding='utf8').write(json.dumps(rep,ensure_ascii=False,indent=2))
 md=['### 埃利奥 10.10 评定结论 · 逐项核对（不代签放行）','',
     '| 层 | 门禁项 | 判定 | 处置 | 责任主体 | 复查时点 | 阻断 |',
     '| --- | --- | --- | --- | --- | --- | --- |']
 for r in rows:
  md.append('| %s | %s | %s | %s | %s | %s | %s |'%(
   r['layer'],r['gate'],r['judgement'],r['disposition'],r['owner'],r['reviewAt'],
   '是' if r['blocking'] else '否'))
 md+=['','**评定结论**：%s。能验层已核验 %d、风险接受 %d、缺口未闭环 %d（其中阻断项 %d）。'%
      (verdict,len(verified),len(accepts),len(gaps),len(blocking)),
      '**签署**：%s；审批人：未指定；例外批准记录：无。'%rep['signoff'],
      '**风险接受三要素**：理由 / 责任主体 / 复查时点齐全才成立，缺一自动降级为缺口未闭环。',
      '**边界**：本表只做逐项核对与结论记录，不是放行签署；CI 通过 ≠ 质量结论，条件之外的风险另行管理。']
 if a.summary:io.open(a.summary,'a',encoding='utf8').write('\n'.join(md)+'\n')
 for r in rows:print('[%s] %s · %s · %s'%(r['disposition'],r['layer'],r['gate'],r['judgement']))
 print('评定结论：%s（已核验=%d 风险接受=%d 缺口=%d 阻断=%d）'%
       (verdict,len(verified),len(accepts),len(gaps),len(blocking)))
 if a.ci:
  for r in blocking:
   print('::notice::%s 阻断项未闭环：%s（%s）'%(TAG,r['gate'],r['reason'][:120]))
  print('::notice::%s %s 能验层=%d 风险接受=%d 缺口=%d 阻断=%d 签署=未签署（不代签）'%
        (TAG,verdict,len(verified),len(accepts),len(gaps),len(blocking)))
 return 0
if __name__=='__main__':sys.exit(main())

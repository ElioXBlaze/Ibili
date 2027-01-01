#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""10.5 协议 5–7：护栏植入缺陷自证（mutation / planted-bug proof）。
每个变异精确匹配一次、只改一个变量，在临时布局副本上跑 validate-repo.py，
要求指定判据必须变红（或负对照必须仍全绿）。不动真实仓库分支，不改任何判据。
用法: python3 scripts/adversarial-selftest.py --layout <布局根> --out <结果 json>
"""
from __future__ import annotations
import argparse,io,json,os,shutil,subprocess,sys,tempfile
MUT=[
 {'id':'M0_baseline','file':None,'old':None,'new':None,'expect':'clean'},
 {'id':'M1_index_old_wording','file':'main/docs/index.md',
  'old':'27 段具名可执行模块','new':'19 传输切片块','expect':'index 现行切分口径'},
 {'id':'M2_spec_drop_current','file':'main/docs/release-spec.md',
  'old':'## 埃利奥现行口径登记（2027-01-01，10.4 落实）','new':'## 历史附录（当期口径已移除）','expect':'规范含埃利奥现行口径登记'},
 {'id':'M3_launcher_drop_fallback','file':'main/Ibili.preview.user.js',
  'old':"notice:'safe-fallback',stringifyErr:String(se)","new":"notice:'minimal',stringifyErr:''","expect":"诊断序列化安全降级"},
 {'id':'M4_launcher_drop_purge','file':'main/Ibili.preview.user.js',
  'old':'function purge(){var n=0;','new':'function purgeNone(){var n=0;','expect':'玻璃补片粘性自适应与 shadowRoot 清理'},
 {'id':'M5_build_drop_glass','file':'main/scripts/build-extension.py',
  "old":"+['glass-scope.js']","new":"+[]","expect":"扩展打包清单驱动玻璃补片"},
 {'id':'M6_workflow_drop_selftest','file':'main/.github/workflows/validate.yml',
  'old':'      annotation_selftest:','new':'      selftest_disabled:','expect':'annotation 取证负对照入口'},
 {'id':'M7_tpl_drop_targets','file':'main/scripts/glass-scope.template.js',
  'old':'var TARGETS = __GLASS_TARGETS__;','new':'var TARGETS = [];','expect':'玻璃补片模板自洽'},
 {'id':'M8_source_tree_drop','file':'pre-version-source/modules/dock.a.js','delete':True,
  'expect':'源树与白名单逐条一致'},
 {'id':'M9_git_metadata_noise','git_noise':True,'expect':'clean'},
 {'id':'M10_workflow_drop_mutation','file':'main/.github/workflows/validate.yml',
  'old':'      mutation_proof:','new':'      mutation_disabled:','expect':'护栏植入缺陷真 CI 入口'},
 {'id':'M11_verifier_drop_sha','file':'main/scripts/verify-extension.py',
  'old':"if h != m['sha256']:bad.append((fn,h[:16]+' != '+m['sha256'][:16]))",
  'new':"if False:bad.append(('skip','sha check removed'))",'expect':'埃利奥 10.6 扩展验包工具'},
 {'id':'M12_linkage_drop_ticks','file':'main/Ibili.preview.user.js',
  'old':'R.linkageTicks=(R.linkageTicks||0)+1;','new':'R.linkageTicks=1;',
  'expect':'Ibili.preview.user.js linkage 动态跟随可观测'},
 {'id':'M13_linkage_drop_follow','file':'main/Ibili.user.js',
  'old':'setInterval(tick,60000)','new':'setInterval(tick,600000)',
  'expect':'Ibili.user.js linkage 动态跟随可观测'},
 {'id':'M14_drop_ext_gate','file':'main/.github/workflows/validate.yml',
  'old':'      ext_verify:','new':'      ext_verify_disabled:','expect':'埃利奥 10.7 发布前验包门禁'},
 {'id':'M15_stalecheck_drop_schema','file':'main/scripts/detect-stale-manifest.py',
  'old':"EXPECT_SCHEMA_FALLBACK='ib.modules.elio.v4'",
  'new':"EXPECT_SCHEMA_FALLBACK='ib.modules.any'",
  'expect':'埃利奥 10.7 陈旧清单检出工具'},
 {'id':'M16_contract_drop_schema','file':'main/Ibili.preview.user.js',
  'old':"if(m.schema!==EXPECT_SCHEMA)r.push('schema='+m.schema);",
  'new':"if(false)r.push('schema');",'expect':'Ibili.preview.user.js 清单结构门控与生效态可观测'},
 {'id':'M17_glass_drop_effective','file':'main/Ibili.user.js',
  'old':'effective:!!(_hits>0&&_patched>0)','new':'effective:true',
  'expect':'Ibili.user.js 清单结构门控与生效态可观测'},
 {'id':'M18_tpl_drop_effective','file':'main/scripts/glass-scope.template.js',
  'old':'S.effective = !!(S.patched > 0 && S.hits > 0);','new':'S.effective = true;',
  'expect':'埃利奥 10.8 玻璃模板生效态'},
 {'id':'M19_summary_drop_delivery','file':'main/.github/workflows/validate.yml',
  'old':'>> "$GITHUB_STEP_SUMMARY"','new':'>> /dev/null',
  'expect':'埃利奥 10.8 验包结论进交付清单'},
 {'id':'M20_contractci_drop_assert','file':'main/scripts/contract-ci-gate.py',
  'old':"ck.append(('phase',e.get('phase')==expect",'new':"ck.append(('phase',True",
  'expect':'埃利奥 10.9 清单门控真 CI 化'},
 {'id':'M21_contractci_drop_input','file':'main/.github/workflows/validate.yml',
  'old':'      contract_ci:','new':'      contract_ci_disabled:',
  'expect':'埃利奥 10.9 清单门控真 CI 化'},
 {'id':'M22_assess_drop_missing','file':'main/scripts/assess-evidence.py',
  'old':"V_PASS,V_FAIL,V_MISS='通过','不通过','证据缺失'",
  'new':"V_PASS,V_FAIL,V_MISS='通过','不通过','通过'",
  'expect':'埃利奥 10.9 评定材料能验分账'},
 {'id':'M23_efffollow_drop_stable','file':'main/scripts/effective-follow.py',
  'old':'stable=(json.dumps(x,sort_keys=True,ensure_ascii=False)',
  'new':'stable=(True or json.dumps(x,sort_keys=True,ensure_ascii=False)',
  'expect':'埃利奥 10.9 多时点跟随复验'},
 {'id':'M24_review_drop_block','file':'main/scripts/assess-review.py',
  'old':"VERDICT_BLOCK='阻断（不放行）'",'new':"VERDICT_BLOCK='放行'",
  'expect':'埃利奥 10.10 评定轮逐项核对'},
 {'id':'M25_review_drop_signoff','file':'main/scripts/assess-review.py',
  'old':"'未签署（不代签）'",'new':"'已签署'",
  'expect':'埃利奥 10.10 评定轮逐项核对'},
 {'id':'M26_review_drop_step','file':'main/.github/workflows/validate.yml',
  'old':'python3 scripts/assess-review.py','new':'python3 scripts/assess-review-disabled.py',
  'expect':'埃利奥 10.10 评定轮逐项核对'},
 {'id':'M27_public_index_relist','file':'main/docs/index.md',
  'old':'## 现行规则速查',
  'new':'[`docs/elio-r10-10.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-10.md)\n\n## 现行规则速查',
  'expect':'不应登记内部过程档案'}, {'id':'M28_contract_count_drift','file':'main/docs/contract.json',
  'old':'"count": 27','new':'"count": 28','expect':'CONTRACT '}, {'id':'M29_channel_ch_drift','file':'main/Ibili.preview.user.js',
  'old':"var CH='先行版',SRC='pre-version-source';",
  'new':"var CH='稳定版',SRC='pre-version-source';",'expect':'M29 '},
]
def clone(src,dst):
    # 沙盒禁止 copystat/chmod：只复制字节，不复制元数据
    os.makedirs(dst,exist_ok=True)
    for e in os.scandir(src):
        d=os.path.join(dst,e.name)
        if e.is_dir(follow_symlinks=False):clone(e.path,d)
        elif e.is_file(follow_symlinks=False):shutil.copyfile(e.path,d)

def run(layout,out,only=None):
 res=[]
 muts=[m for m in MUT if only is None or m['id'] in only]
 tmp=tempfile.mkdtemp(prefix='elio_mut_',dir=os.environ.get('ELIO_MUT_TMP') or tempfile.gettempdir())
 for m in muts:
  root=os.path.join(tmp,m['id']);clone(layout,root)
  applied=False
  if m.get('git_noise'):
   g=os.path.join(root,'pre-version-source','.git')
   os.makedirs(os.path.join(g,'objects'),exist_ok=True)
   io.open(os.path.join(g,'HEAD'),'w').write('ref: refs/heads/main\n')
   io.open(os.path.join(g,'objects','noise'),'w').write('planted-vcs-metadata\n')
   applied=True
  elif m.get('delete'):
   p=os.path.join(root,m['file'])
   if os.path.isfile(p):os.remove(p);applied=True
  elif m.get('file') is None and not m.get('delete') and not m.get('git_noise'):
   applied=True   # 无改动基线（M0）
  elif m.get('file'):
   p=os.path.join(root,m['file']);s=io.open(p,encoding='utf8').read()
   cnt=s.count(m['old'])
   if cnt==1:
    io.open(p,'w',encoding='utf8').write(s.replace(m['old'],m['new'],1));applied=True
   else:applied='ambiguous(%d)'%cnt
  if applied is not True:
   res.append({'id':m['id'],'applied':applied,'verdict':'INVALID_MUTATION'});continue
  env=dict(os.environ)
  if not env.get('GH_TOKEN'):
   env['GH_TOKEN']=io.open('/data/workspace/.gh_pat').read().strip()
  cmd=[sys.executable,os.path.join(root,'main','scripts','validate-repo.py'),
       '--check-preview','--check-branches',
       '--source-root',os.path.join(root,'pre-version-source'),
       '--source-artifact',os.path.join(root,'artifact.js'),
       '--ext-root','']
  # artifact 用真源树顺序拼串，与 CI 同口径
  man=json.load(io.open(os.path.join(root,'pre-version-source','modules','manifest.json'),encoding='utf8'))
  with open(os.path.join(root,'artifact.js'),'wb') as f:
   for x in sorted(man['modules'],key=lambda y:y['order']):
    p=os.path.join(root,'pre-version-source',x['path'])
    if os.path.isfile(p):f.write(io.open(p,'rb').read())
  try:r=subprocess.run(cmd,capture_output=True,text=True,cwd=os.path.join(root,'main'),env=env,timeout=240)
  except Exception as e:
   res.append({'id':m['id'],'applied':True,'verdict':'RUN_ERROR','err':str(e)[:200]});continue
  fails=[l.strip() for l in (r.stdout+r.stderr).splitlines() if '[FAIL]' in l]
  exp=m['expect']
  if exp=='clean':verdict='PASS(clean)' if (r.returncode==0 and not fails) else 'LEAK'
  else:verdict='PASS(killed)' if any(exp in x for x in fails) else 'SURVIVED'
  res.append({'id':m['id'],'applied':True,'expect':exp,'verdict':verdict,
              'rc':r.returncode,'fails':fails[:12]})
  print(m['id'],verdict,'fails',len(fails),[x[:70] for x in fails[:4]],flush=True)
 shutil.rmtree(tmp,ignore_errors=True)
 io.open(out,'w',encoding='utf8').write(json.dumps({'mutations':res,
   'summary':{'total':len(muts),'pass':sum(1 for x in res if str(x.get('verdict','')).startswith('PASS')),
              'survived':sum(1 for x in res if x.get('verdict')=='SURVIVED'),
              'leak':sum(1 for x in res if x.get('verdict')=='LEAK'),
              'invalid':sum(1 for x in res if x.get('verdict')=='INVALID_MUTATION')}},ensure_ascii=False,indent=2))
 return res
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--layout',required=True);ap.add_argument('--out',required=True)
 ap.add_argument('--only',default=None,help='逗号分隔的变异 ID，只跑指定项')
 a=ap.parse_args();run(a.layout,a.out,a.only.split(',') if a.only else None)

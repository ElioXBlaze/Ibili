#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""埃利奥 10.1：源更新后主动 purge jsDelivr 分支端点，消掉最长 12h 边缘陈旧。
官方公开接口无需 token；失败 continue（退回启动器侧的 HEAD 新鲜度挑战），不阻断发版。"""
import io,json,sys,time,argparse,urllib.request,urllib.error
REPO='ElioXBlaze/Ibili'
def get(u,timeout=30):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'ib-elio-purge'}),timeout=timeout) as r:
   return r.status,r.read().decode('utf8','replace')
 except urllib.error.HTTPError as e:return e.code,e.read().decode('utf8','replace')
 except Exception as e:return 'ERR',str(e)
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--branch',default='pre-version-source')
 ap.add_argument('--files',nargs='*',default=['probe.json','modules/manifest.json'])
 ap.add_argument('--verify',action='store_true')
 ap.add_argument('--out',default=None)
 a=ap.parse_args()
 res=[]
 for f in a.files:
  u='https://purge.jsdelivr.net/gh/%s@%s/%s'%(REPO,a.branch,f)
  code,body=get(u);ok=False
  try:ok=json.loads(body).get('status')=='finished'
  except Exception:pass
  v=None
  if a.verify and ok:
   time.sleep(5)
   v=get('https://cdn.jsdelivr.net/gh/%s@%s/%s'%(REPO,a.branch,f))[0]
  res.append({'file':f,'purge':u,'status':code,'ok':bool(ok),'readback':v,'body':body[:200]})
  time.sleep(1)
 out={'branch':a.branch,'results':res,'allOk':all(x['ok'] for x in res)}
 if a.out:io.open(a.out,'w',encoding='utf8').write(json.dumps(out,ensure_ascii=False,indent=2))
 print(json.dumps(out,ensure_ascii=False))
 # 不阻断：purge 失败退回启动器 HEAD 挑战
 return 0
if __name__=='__main__':sys.exit(main())

from util import *
import json
exec(open('auto.py').read().split('with sync')[0].split('import sys')[1])
with sync_playwright() as p:
    b=browser(p);e=[];q=page(b,390,844,e);n=0
    for r in range(8):
        for l in (8,9,15,16,-1):
            q.evaluate("lemurmatch.log=[]");o=q.evaluate(RUN,[l,r*31+l+3,True])
            if o['bad']:
                print(l,json.dumps(q.evaluate("lemurmatch.log"))[:500]);n+=1
            if n>7: raise SystemExit

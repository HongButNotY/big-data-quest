"""Pretend AI server for testing (port 8799)."""
import json,time,re
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
LOG=[];ACTIVE=[0,0]
class H(BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def out(s,c,o):
        b=(o if isinstance(o,str) else json.dumps(o)).encode();s.send_response(c);s.send_header('Content-Type','application/json');s.send_header('Content-Length',str(len(b)));s.end_headers()
        try:s.wfile.write(b)
        except OSError:pass
    def do_GET(s):
        if s.path=='/log':return s.out(200,{'log':LOG,'max_parallel':ACTIVE[1]})
        if s.path=='/v1/redirect':s.send_response(302);s.send_header('Location','http://example.com/');s.send_header('Content-Length','0');s.end_headers();return
        s.out(200,{'data':[{'id':m} for m in ['good','bad','slow','strict','empty','inject','qwen-fake']]})
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers['Content-Length'])));ACTIVE[0]+=1;ACTIVE[1]=max(ACTIVE)
        try:
            m=d.get('model');u=d['messages'][-1]['content'];parts=re.findall(r'<part id="(\w)" max="([\d.]+)"',u)
            LOG.append({'path':s.path,'model':m,'parts':[p[0] for p in parts],'keys':sorted(d),'chars':len(u),'has_scheme':'<marking_scheme>' in u and '<sample_answer>' in u,'hdr':sorted(k.lower() for k in s.headers if k.lower() in('x-api-key','authorization','anthropic-version','x-bdq','x-target','cookie','origin'))})
            js=json.dumps({'parts':[{'part':a,'score':float(b)-.5,'good':'You named the main idea.','missing':'Add <b>one</b> reason.'} for a,b in parts]})
            if s.path.endswith('/messages'):return s.out(200,{'stop_reason':'end_turn','content':[{'type':'text','text':js}]})
            t='<think>{"parts": maybe}</think>\nHere it is:\n```json\n'+js+'\n```'
            if m=='bad':t='I think this is quite good!'
            if m=='empty':t=''
            if m=='slow':time.sleep(8)
            if m=='inject':t=json.dumps({'parts':[{'part':a,'score':999,'good':'<img src=x onerror=alert(1)>','missing':''} for a,b in parts]})
            if m=='strict' and set(d)-{'model','messages'}:return s.out(400,{'error':{'message':'unknown field'}})
            if m=='qwen-fake':time.sleep(.6)
            s.out(200,{'choices':[{'message':{'content':t}}]})
        finally:ACTIVE[0]-=1
ThreadingHTTPServer(('127.0.0.1',8799),H).serve_forever()

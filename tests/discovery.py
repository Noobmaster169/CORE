"""Check user and repository scope in an isolated Codex home without starting an agent."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

tool = Path(__file__).resolve().parents[1] / 'core'
with tempfile.TemporaryDirectory() as temp:
    root = Path(temp) / 'project'
    home = Path(temp) / 'home'
    root.mkdir()
    home.mkdir()
    subprocess.run(['git','init','-q'],cwd=root,check=True)
    subprocess.run([tool,'init','--apply'],cwd=root,check=True,stdout=subprocess.DEVNULL)
    env = dict(PATH=os.environ['PATH'], HOME=str(home), CODEX_HOME=str(home))
    plain=Path(temp)/'existing repository'
    plain.mkdir()
    subprocess.run(['git','init','-q'],cwd=plain,check=True)
    subprocess.run([tool,'install-skill'],env=env,cwd=plain,check=True)
    with subprocess.Popen(['codex','app-server'],cwd=root,env=env,stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True) as host:
        def request(i, method, params):
            msg = {'method':method,'params':params}
            if i:
                msg['id']=i
            print(json.dumps(msg),file=host.stdin,flush=True)
            if i:
                for line in host.stdout:
                    answer=json.loads(line)
                    if answer.get('id')==i:
                        if 'error' in answer:
                            raise RuntimeError(answer['error'])
                        return answer['result']
                raise RuntimeError('Host closed before answering')
        try:
            request(1,'initialize',{'clientInfo':{'name':'core-check','version':'0.1.0'}})
            request(None,'initialized',{})
            for i,folder,installed in [(2,plain,home/'skills/core'), (3,root,root/'.agents/skills/core')]:
                result=request(i,'skills/list',{'cwds':[str(folder)],'forceReload':True})
                matches=[s for item in result['data'] for s in item['skills'] if s['name']=='core']
                for skill in matches:
                    print(folder.name,skill.get('scope'),skill.get('enabled'),skill.get('path'))
                assert any(s.get('enabled') and Path(s['path'])==installed/'SKILL.md' for s in matches)
            assert not any((plain/p).exists() for p in ['AGENTS.md','.core','.agents'])
        finally:
            host.terminate()
            try:
                host.wait(timeout=3)
            except subprocess.TimeoutExpired:
                host.kill()

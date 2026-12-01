# Arma una sola página HTML (todo adentro) para publicarla como link
import re, os
root=os.path.dirname(os.path.abspath(__file__))
rd=lambda p: open(os.path.join(root,p),encoding='utf8').read()
html=rd('index.html')
body=re.search(r'<body>(.*?)<script',html,re.S).group(1)
css=rd('css/style.css')
js=''.join('\n'+rd('js/'+f+'.js') for f in ['data','engine','match','gfx','extras','ui'])
assert '</script' not in js.lower()
out=f'''<title>Bolivia Manager</title>
<style>:root{{color-scheme:dark}}
{css}</style>
{body}
<script>{js}
</script>
'''
os.makedirs(os.path.join(root,'dist'),exist_ok=True)
open(os.path.join(root,'dist','bolivia_manager.html'),'w',encoding='utf8').write(out)
print('dist/bolivia_manager.html',len(out)//1024,'KB')

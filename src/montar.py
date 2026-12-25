# junta tudo num arquivo só: python3 montar.py  (precisa de: npm i three@0.170.0 esbuild@0.24.0)
import pathlib, subprocess, os
a = pathlib.Path(__file__).resolve().parent
nm = os.environ.get('NODE_MODULES', str(a.parent/'node_modules'))
app = subprocess.run([nm+'/.bin/esbuild', str(a/'app3d.js'), '--bundle', '--format=iife', '--minify', '--charset=utf8'], capture_output=True, text=True, check=True, env={**os.environ, 'NODE_PATH': nm}).stdout
h = (a/'pagina.html').read_text()
h = h.replace('/*SIM*/', (a/'sim.js').read_text()).replace('/*APP*/', app.replace('</script', '<\\/script'))
(a.parent/'index.html').write_text(h)

# segunda página: a Simulação (domo)
app = subprocess.run([nm+'/.bin/esbuild', str(a/'domo.js'), '--bundle', '--format=iife', '--minify', '--charset=utf8'], capture_output=True, text=True, check=True, env={**os.environ, 'NODE_PATH': nm}).stdout
(a.parent/'domo.html').write_text((a/'domo.html').read_text().replace('/*APP*/', app.replace('</script', '<\\/script')))

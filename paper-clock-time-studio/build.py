"""Build Paper-Clock-Time-Studio.html (one offline file) from src/."""
import base64, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = lambda f: open(os.path.join(HERE, 'src', f), encoding='utf-8').read()
b64 = lambda f, mime: 'data:' + mime + ';base64,' + base64.b64encode(open(os.path.join(HERE, 'assets', f), 'rb').read()).decode()
logo = b64('logo.png', 'image/png')
css = src('styles.css').replace('BALOO_URL', b64('baloo2.woff2', 'font/woff2')).replace('ANDIKA400_URL', b64('andika400.woff2', 'font/woff2')).replace('ANDIKA700_URL', b64('andika700.woff2', 'font/woff2'))
js = '\n'.join(src(f) for f in ['time.js', 'sound.js', 'clock.js', 'art.js', 'ui.js', 'app.js', 'teach.js', 'practice.js', 'games.js', 'teacher.js'])
html = src('index.html').replace('/*CSS*/', css).replace('/*JS*/', js).replace('LOGO_URL', logo)
out = os.path.join(os.path.dirname(HERE), 'Paper-Clock-Time-Studio.html')
open(out, 'w', encoding='utf-8').write(html)
print('built', out, round(len(html) / 1024), 'KB')

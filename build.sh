set -e
npx esbuild app.jsx --bundle --minify --format=iife --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=bundle.js --log-level=warning
python3 - <<'PY'
js=open('bundle.js').read().replace('</script','<\\/script')
css=open('style.css').read()
html='''<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>Bhasha AI</title>
<meta name="claude:search" content="Bhasha AI is an Apple Liquid Glass style translator app prototype built with Glisse and GSAP. It shows voice, camera and conversation translation, history and settings screens with animations, in purple with light and dark mode.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>'''+css+'''</style></head><body><div id="root"></div><script>'''+js+'''</script></body></html>'''
open('index.html','w').write(html)
PY
ls -la index.html
mkdir -p www && cp index.html www/index.html

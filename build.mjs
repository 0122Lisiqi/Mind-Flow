import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs'
const txt=file=>read(file,'utf8')
let html=txt('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+txt('style.css')+'</style>')
// Use the same script order for direct file:// loading and the bundled page.
html=html.replace(/<script src="([^"]+\.js)"><\/script>/g,(_,src)=>'<script>'+txt(src)+'</script>')
for(const src of ['assets/fox.png','assets/night.png','assets/turn.png'])html=html.replaceAll(src,()=>'data:image/png;base64,'+read(src).toString('base64'))
html=html.replace(/assets\/voice\/[\w/-]+\.mp3/g,src=>'data:audio/mpeg;base64,'+read(src).toString('base64'))
mkdirSync('dist',{recursive:true})
writeFileSync('dist/脑序-Mind-Flow.html',html)

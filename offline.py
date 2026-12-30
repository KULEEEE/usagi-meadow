from pathlib import Path
import base64,gzip,json
# Pack the local build without depending on a network or CDN.
encoded={p.name:base64.b64encode(gzip.compress(p.read_bytes(),mtime=0)).decode() for p in [Path('park.glb'),Path('street.glb'),Path('usagi.glb'),*Path('.').glob('*.wav')]}
boot="""<script>
(async()=>{
window.assets={}
await Promise.all(Object.entries(PACKED).map(async ([name,data])=>{
const buf=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
const stream=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))
assets[name]=URL.createObjectURL(await new Response(stream).blob())
}));
CODE
})().catch(e=>{console.error(e);fail()})
</script>"""
Path('Usagi-Seoul-v9.html').write_text(Path('index.html').read_text().replace('<script src="bundle.js?v=9" onerror="fail()"></script>',boot.replace('PACKED',json.dumps(encoded)).replace('CODE',Path('bundle.js').read_text().replace('</script','<\\/script'))))

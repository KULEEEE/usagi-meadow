# Extract the two zones from the Blender mobile export.
import struct,json,sys
b=open(sys.argv[1],'rb').read()
n=struct.unpack_from('<I',b,12)[0]
for street in [False,True]:
 g=json.loads(b[20:20+n])
 out=bytearray()
 views=[];acc=[];nodes=[];meshes=[]
 def view(o):
  v=g['bufferViews'][o['bufferView']].copy()
  a=v.get('byteOffset',0)+28+n
  v['byteOffset']=len(out)
  out.extend(b[a:a+v['byteLength']])
  out.extend(bytes(-len(out)%4))
  o['bufferView']=len(views);views.append(v)
 def link(i):
  a=g['accessors'][i].copy();view(a);acc.append(a);return len(acc)-1
 view(g['images'][0])
 for node in g['nodes']:
  if node['name'].startswith(('Jongno','Bus'))!=street:continue
  m=g['meshes'][node['mesh']];node['mesh']=len(meshes)
  nodes.append(node);meshes.append(m)
  for p in m['primitives']:
   p['indices']=link(p['indices'])
   p['attributes']={k:link(i) for k,i in p['attributes'].items()}
 g.update(nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[{'byteLength':len(out)}])
 g['scenes'][0]['nodes']=list(range(len(nodes)))
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 open('street.glb' if street else 'park.glb','wb').write(struct.pack('<4sIII4s',b'glTF',2,len(out)+len(j)+28,len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\0')+out)

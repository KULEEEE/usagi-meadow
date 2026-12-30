import zipfile,sys,wave,io,audioop
z=zipfile.ZipFile(sys.argv[1])
for n in sorted(z.namelist()):
 if not n.endswith('wav'):continue
 f=wave.open(io.BytesIO(z.read(n)))
 a=f.readframes(f.getnframes());i=int(n[4:6])
 print(i,f.getparams()[:4],audioop.max(a,3),[round(audioop.rms(a[j:j+14400],3)/83886)for j in range(0,len(a),14400)])
 if i in (1,2,5,8,11):
  a=audioop.ratecv(audioop.lin2lin(a,3,2),2,1,48000,24000,None)[0]
  with wave.open(str(i)+'.wav','wb') as o:
   o.setparams((1,2,24000,0,'NONE','NONE'));o.writeframes(audioop.mul(a,2,27000/audioop.max(a,2)))

# índice de los sonidos CC0: nombre, duración, título, etiquetas y descripción (para buscar con grep)
import pyarrow.parquet as pq, json, io, soundfile as sf
D={}
for x in ('dev','eval'): D.update(json.load(open(f'/home/user/sonidos_cc0/bruto/{x}_info.json')))
o=open('/home/user/sonidos_cc0/indice.tsv','w'); n=mal=0
for i in range(3):
    f=pq.ParquetFile(f'/home/user/sonidos_cc0/bruto/train-0000{i}-of-00003.parquet')
    for g in range(f.num_row_groups):
        t=f.read_row_group(g,columns=['name','split','caption','audio'])
        for nm,cap,au in zip(t['name'].to_pylist(),t['caption'].to_pylist(),t['audio'].to_pylist()):
            k=nm.split('/')[-1].split('.')[0]; d=D.get(k,{})
            if 'zero' not in d.get('license',''): mal+=1; continue
            try: s=sf.info(io.BytesIO(au['bytes'])); dur=s.frames/s.samplerate
            except Exception: dur=-1
            lim=lambda s:' '.join(str(s).split())
            o.write('\t'.join([k,f'{i}:{g}',f'{dur:.1f}',lim(d.get('title','')),','.join(d.get('tags',[]))[:160],lim(cap)[:400]])+'\n'); n+=1
print('CC0 comprobados',n,'| descartados',mal)

import sys,json,os,numpy as np,soundfile as sf,onnxruntime as ort,time
from tokenizers import Tokenizer
tk=Tokenizer.from_file('tokenizer.json'); so=ort.SessionOptions(); so.intra_op_num_threads=4
S=lambda n:ort.InferenceSession(f'onnx/{n}.onnx',so)
enc,emb,lm,dec=[S(n) for n in('speech_encoder','embed_tokens','language_model_q4','conditional_decoder')]
L=json.load(open('../w/peliculas/cartel/script.json'))['parts']['p2']['lines']; os.makedirs('takes',exist_ok=True); cache={}
EX={'[shout]':.95,'[shock]':.9,'[surprise]':.8,'[quiet]':.55,'[sweet]':.6,'[doubt]':.6,'[nervous]':.65,'[cold]':.45,'[fast]':.8,'[proud]':.7,'[relief]':.9,'[serious]':.55,'[small]':.6}
K0,K1=int(sys.argv[1]),int(sys.argv[2]); only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(L))
def gen(text,who,ex,seed,temp=.75):
  R=np.random.default_rng(seed)
  if who not in cache: a,_=sf.read(f'ref_{who}.wav',dtype='float32'); cache[who]=enc.run(None,{'audio_values':a[None]})
  ce,pt,xv,pf=cache[who]; ids=np.array([tk.encode('[es]'+text.lower()).ids],dtype=np.int64); pos=np.where(ids>=6561,0,np.arange(ids.shape[1])[None]-1).astype(np.int64)
  e=np.concatenate([ce,emb.run(None,{'input_ids':ids,'position_ids':pos,'exaggeration':np.array([ex],np.float32)})[0]],1)
  pk={f'past_key_values.{l}.{k}':np.zeros([1,16,0,64],np.float32) for l in range(30) for k in('key','value')}; am=np.ones((1,e.shape[1]),np.int64); out=[6561]; mx=int(25*(1.2+len(text)*.11))
  for i in range(mx):
    lg,*pv=lm.run(None,{'inputs_embeds':e,'attention_mask':am,**pk}); z=lg[0,-1].astype(np.float64); u=np.array(sorted(set(out))); z[u]=np.where(z[u]<0,z[u]*1.3,z[u]/1.3)
    z/=temp; z-=z.max(); p=np.exp(z); p/=p.sum(); p[p<.05*p.max()]=0; p/=p.sum(); t=int(R.choice(len(p),p=p)); out.append(t)
    if t==6562: break
    e=emb.run(None,{'input_ids':np.array([[t]]),'position_ids':np.array([[i+1]]),'exaggeration':np.array([ex],np.float32)})[0]; am=np.concatenate([am,np.ones((1,1),np.int64)],1); pk=dict(zip(pk,pv))
  q=[t for t in out[1:] if t<6561]; w=dec.run(None,{'speech_tokens':np.concatenate([pt,np.array([q])],1).astype(np.int64),'speaker_embeddings':xv,'speaker_features':pf})[0]; return np.squeeze(w)
for k in range(K0,K1):
  for i in only:
    f=f'takes/{i:02d}_{k}.wav'
    if os.path.exists(f): continue
    who,tag,tx=L[i]; t=time.time(); w=gen(tx,who,EX[tag],100*k+i); sf.write(f,w,24000); print(i,k,who,round(len(w)/24000,2),round(time.time()-t,1),flush=True)
print('FIN')

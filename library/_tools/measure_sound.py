# Compare a video's sound with the reference recipe (library/styles/SOUND_SPEC.md). Split first: python -m demucs -n htdemucs -o sep FILE.wav; then set S to sep/htdemucs/ and run with the names. Needs librosa, soundfile.
import sys,glob,os,numpy as np,soundfile as sf,librosa,json
S='/tmp/claude-0/s/121443400068/scratchpad/ref/sep/htdemucs/'; SR=22050; H=512; db=lambda x:20*np.log10(np.maximum(x,1e-7)); KEY='C C# D Eb E F F# G Ab A Bb B'.split()
maj=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]); mi=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
ld=lambda p: librosa.load(p,sr=SR,mono=True)[0]
for d in sys.argv[1:] or sorted(os.listdir(S)):
    v,dr,b,o=[ld(f'{S}{d}/{k}.wav') for k in ('vocals','drums','bass','other')]; bed=dr+b+o; T=len(v)/SR
    rv=db(librosa.feature.rms(y=v,hop_length=H)[0]); rb=db(librosa.feature.rms(y=bed,hop_length=H)[0]); sp=rv>np.percentile(rv,90)-14; ga=rv<np.percentile(rv,90)-26
    r=lambda x:float(db(np.sqrt(np.mean(x**2)))); on=[len(librosa.onset.onset_detect(y=x,sr=SR,hop_length=H,backtrack=False,delta=.12))/T for x in (o,dr)]
    oe=librosa.onset.onset_strength(y=bed,sr=SR,hop_length=H); tp=float(np.atleast_1d(librosa.feature.tempo(onset_envelope=oe,sr=SR,hop_length=H))[0]); ac=librosa.autocorrelate(oe-oe.mean(),max_size=200); puls=float(ac[20:].max()/ac[0])
    P=np.mean(np.abs(librosa.stft(bed,n_fft=2048))**2,1); f=librosa.fft_frequencies(sr=SR,n_fft=2048); P/=P.sum(); bands=[round(100*P[(f>=a)&(f<c)].sum()) for a,c in ((0,120),(120,400),(400,1500),(1500,5000),(5000,11000))]; cen=float((f*np.sqrt(P)).sum()/np.sqrt(P).sum())
    C=librosa.feature.chroma_cqt(y=b+o,sr=SR).mean(1); best=max(((np.corrcoef(np.roll(q,k),C)[0,1],KEY[k]+n) for k in range(12) for q,n in ((maj,''),(mi,'m'))))
    m=db(librosa.feature.rms(y=bed,hop_length=H)[0]); w=int(3*SR/H); sm=np.convolve(m,np.ones(w)/w,'valid'); 
    rp=db(np.abs(librosa.effects.percussive(bed,margin=3))); pk=librosa.util.peak_pick(librosa.feature.rms(y=librosa.effects.percussive(bed,margin=3),hop_length=H)[0],pre_max=8,post_max=8,pre_avg=30,post_avg=30,delta=.02,wait=12); lv=db(librosa.feature.rms(y=librosa.effects.percussive(bed,margin=3),hop_length=H)[0]); sfx=[round(float(k*H/SR),1) for k in pk if lv[k]>np.median(rv[sp])-9]
    print(f"{d:5} {T:5.0f}s bed/voice {np.median(rb[sp])-np.median(rv[sp]):6.1f} dB  rise in pauses {np.median(rb[ga])-np.median(rb[sp]) if ga.sum()>5 else float('nan'):+5.1f}  level swing(3s) {np.percentile(sm,95)-np.percentile(sm,5):4.1f} dB  stems vs voice: drums {r(dr)-r(v):5.0f} bass {r(b)-r(v):5.0f} other {r(o)-r(v):5.0f}  notes/s {on[0]:.1f} drum hits/s {on[1]:.1f}  tempo {tp:3.0f} pulse {puls:.2f}  energy% <120,400,1.5k,5k,+ {bands} centre {cen:4.0f}Hz  key {best[1]} loud hits/min {len(sfx)/T*60:.1f} {sfx[:9]}")

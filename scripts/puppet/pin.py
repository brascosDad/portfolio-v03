"""Renders public/hero/desk/pin.webp: a Phillips pan-head screw on a turned washer,
lit like machined metal, with its own soft shadow. Run: python3 scripts/puppet/pin.py"""
import numpy as np, cv2
def sprite(R0=10.5, S=8, phillips=True):
    wr=R0*1.5; size=int(np.ceil(wr*2+10)); N=size*S
    y,x=np.mgrid[0:N,0:N].astype(np.float32); c=N/2
    x=(x-c)/S; y=(y-c)/S; r=np.hypot(x,y)
    # heights in the same units as x,y
    tw=0.12*R0                                   # washer thickness
    hw=np.where(r<wr-0.08*R0, tw, tw*np.clip((wr-r)/(0.08*R0),0,1))
    t=np.clip(r/R0,0,1)
    hh=tw+0.08*R0+0.30*R0*np.sqrt(np.clip(1-t**2.4,0,1))   # pan head dome
    rot=0.35; u=np.abs(x*np.cos(rot)+y*np.sin(rot)); v=np.abs(-x*np.sin(rot)+y*np.cos(rot))
    arm=0.6*R0
    def groove(al,ac):
        w=0.16*R0*np.clip(1-al/arm,0.3,1)+0.03*R0
        return np.clip(1-ac/w,0,1)**0.7*(al<arm)*(0.28*R0*(1-al/arm)+0.06*R0)
    rec=np.maximum(groove(u,v),groove(v,u)) if phillips else 0*r
    head=r<R0
    h=np.where(head,hh-rec,hw)
    h=cv2.GaussianBlur(h,(0,0),0.6*S/4)
    gy,gx=np.gradient(h); gx*=S; gy*=S
    n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    # reflect the view ray; metal = mostly reflection of a soft studio (bright above-left, dark below)
    Rz=2*n[...,2:3]*n; Rz[...,2]-=1
    sky=np.clip(0.5-0.55*Rz[...,1]-0.25*Rz[...,0],0,1)
    env=0.18+0.75*sky**1.6
    L=np.array([-0.5,-0.65,0.58]); L/=np.linalg.norm(L); Hv=L+np.array([0,0,1.]); Hv/=np.linalg.norm(Hv)
    spec=np.clip(n@Hv,0,1)**90
    rng=np.random.default_rng(1)
    brush=cv2.GaussianBlur(rng.normal(0,1,(N,N)).astype(np.float32),(0,0),S*0.15)
    ang=np.arctan2(y,x)
    turn=0.04*np.sin(r*S*0.9)*(~head)              # turned rings on the washer
    col=np.where(head,0.92,0.80)*env+1.1*spec+0.03*brush+turn
    col=col*(1-0.45*np.clip(rec/(0.25*R0),0,1))    # recess bottoms dark
    sh=np.clip(1-(r-R0)/(0.12*R0),0,1)*(r>=R0)*0.5 # head's contact shadow on the washer
    col=np.clip(col*(1-sh),0,1)
    a=np.clip((wr-r)*S/2+0.5,0,1)
    img=np.dstack([col,col,col*1.01,a])
    img=cv2.resize((np.clip(img,0,1)*255).astype(np.uint8),(size,size),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    sha=np.zeros((size,size),np.float32)
    cv2.circle(sha,(size//2+int(0.08*R0)+1,size//2+int(0.15*R0)+1),int(wr),1,-1,cv2.LINE_AA)
    sha=cv2.GaussianBlur(sha,(0,0),max(1,0.12*R0))*0.5
    A=img[...,3:4]; out=np.zeros_like(img)
    out[...,3:4]=A+sha[...,None]*(1-A)
    out[...,:3]=img[...,:3]*A/np.maximum(out[...,3:4],1e-4)
    return (np.clip(out,0,1)*255).astype(np.uint8)


if __name__ == "__main__":
    from PIL import Image
    Image.fromarray(sprite(R0=42, S=4)).save("public/hero/desk/pin.webp", lossless=True)

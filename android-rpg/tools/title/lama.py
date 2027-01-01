import cv2,numpy as np,onnxruntime as ort
exec(open('/tmp/tt/prep.py').read().split("o=im.copy()")[0])
S=ort.InferenceSession('/tmp/lama/lama.onnx',providers=['CPUExecutionProvider']);nm=[i.name for i in S.get_inputs()]
def fill(im,m,x,y,w):
    c=cv2.resize(im[y:y+w,x:x+w],(512,512),interpolation=cv2.INTER_AREA);k=(cv2.resize(m[y:y+w,x:x+w],(512,512))>10).astype('f4')
    o=S.run(None,{nm[0]:(c[:,:,::-1].transpose(2,0,1)[None]/255.).astype('f4'),nm[1]:k[None,None]})[0][0].transpose(1,2,0)[:,:,::-1]
    if o.max()<2:o=o*255
    o=cv2.resize(np.clip(o,0,255).astype('f4'),(w,w),interpolation=cv2.INTER_CUBIC);a=cv2.GaussianBlur((m[y:y+w,x:x+w]>0).astype('f4'),(0,0),1.2);a=np.maximum(a,(m[y:y+w,x:x+w]>0))[...,None]
    r=im.copy();r[y:y+w,x:x+w]=np.clip(im[y:y+w,x:x+w]*(1-a)+o*a,0,255).astype('u1');return r
H,Wd=im.shape[:2]
bats=np.zeros((H,Wd),'u1')
for a,b,c,d_ in [(340,122,396,158),(445,208,542,268),(410,270,450,302),(460,310,492,340),(500,296,536,320),(488,328,510,344),(513,352,540,372),(790,272,850,308),(816,252,840,266),(836,300,874,318),(858,234,914,276),(854,324,868,336),(812,338,834,352),(972,282,1000,302),(994,326,1018,342),(1020,256,1112,322),(1032,234,1072,260),(1032,340,1070,364),(510,352,540,374)]:cv2.rectangle(bats,(a,b),(c,d_),255,-1)
dr=np.zeros((H,Wd),'u1')
for i in range(0,400):
    t=cs(s[i],1);t/=np.hypot(*t);cv2.circle(dr,tuple(P[i].astype(int)),int(W[i]+7),255,-1)
hp=np.array([(634,190),(642,150),(652,120),(668,82),(682,88),(676,112),(700,86),(712,90),(716,150),(706,172),(668,198),(650,198)]);cv2.fillPoly(dr,[hp],255);dr=cv2.dilate(dr,np.ones((7,7)))
boy=np.zeros((H,Wd),'u1');cv2.fillPoly(boy,[np.array([(50,60),(250,90),(262,205),(330,190),(395,235),(392,345),(425,470),(565,570),(560,600),(505,595),(415,545),(405,630),(420,696),(195,696),(200,600),(222,500),(215,410),(172,445),(165,330),(130,300)])],255)
b=im.copy()
b=fill(b,bats,300,60,300);b=fill(b,bats,770,180,360)
b=fill(b,dr,440,0,512);b=fill(b,boy,0,60,696)
cv2.imwrite('/tmp/tt/bg.png',b);cv2.imwrite('/tmp/tt/dr.png',dr);cv2.imwrite('/tmp/cc.png',b)

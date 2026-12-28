"""Ghép lên nền trắng tuyệt đối: bóng mờ dần về trắng ở mép để ảnh/video tan vào trang."""
import numpy as np,sys
from PIL import Image
def comp(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;h,w,_=a.shape
    Y,X=np.mgrid[0:h,0:w];d=np.minimum.reduce([X/w,1-X/w,(Y/h)*.61,(1-Y/h)*.61]);m=np.clip(d/.045,0,1);m=m*m*(3-2*m)
    al=a[...,3:];soft=np.clip((al-.035)/.965,0,1);al=np.where(al>.985,al,soft)*m[...,None];return Image.fromarray(((a[...,:3]*al+1-al)*255).round().astype(np.uint8))
if __name__=='__main__': comp(sys.argv[1]).save(sys.argv[2])

import zlib,struct
def decode(path):
    d=open(path,'rb').read(); assert d[:8]==b'\x89PNG\r\n\x1a\n'
    p=8; idat=b''; pal=None; trns=None
    while p<len(d):
        n,t=struct.unpack('>I4s',d[p:p+8]); c=d[p+8:p+8+n]; p+=12+n
        if t==b'IHDR': w,h,bd,ct,_,_,il=struct.unpack('>IIBBBBB',c)
        elif t==b'PLTE': pal=c
        elif t==b'tRNS': trns=c
        elif t==b'IDAT': idat+=c
    assert il==0,'interlaced'
    ch={0:1,2:3,3:1,4:2,6:4}[ct]; bpp=max(1,ch*bd//8); stride=(w*ch*bd+7)//8
    raw=zlib.decompress(idat); out=bytearray(); prev=bytearray(stride); pos=0
    for y in range(h):
        f=raw[pos]; line=bytearray(raw[pos+1:pos+1+stride]); pos+=1+stride
        if f==1:
            for i in range(bpp,stride): line[i]=(line[i]+line[i-bpp])&255
        elif f==2:
            for i in range(stride): line[i]=(line[i]+prev[i])&255
        elif f==3:
            for i in range(stride): line[i]=(line[i]+(((line[i-bpp] if i>=bpp else 0)+prev[i])>>1))&255
        elif f==4:
            for i in range(stride):
                a=line[i-bpp] if i>=bpp else 0; b=prev[i]; c=prev[i-bpp] if i>=bpp else 0
                pa=abs(b-c); pb=abs(a-c); pc=abs(a+b-2*c)
                pr=a if pa<=pb and pa<=pc else (b if pb<=pc else c)
                line[i]=(line[i]+pr)&255
        out+=line; prev=line
    px=[[None]*w for _ in range(h)]
    for y in range(h):
        row=out[y*stride:(y+1)*stride]
        for x in range(w):
            if ct==6 and bd==8: px[y][x]=tuple(row[x*4:x*4+4])
            elif ct==2 and bd==8: px[y][x]=tuple(row[x*3:x*3+3])+(255,)
            elif ct==0 and bd==8: v=row[x]; px[y][x]=(v,v,v,255)
            elif ct==4 and bd==8: v=row[x*2]; px[y][x]=(v,v,v,row[x*2+1])
            elif ct==3:
                if bd==8: i=row[x]
                else:
                    per=8//bd; i=(row[x//per]>>(8-bd*(x%per+1)))&((1<<bd)-1)
                a=trns[i] if trns and i<len(trns) else 255
                px[y][x]=(pal[i*3],pal[i*3+1],pal[i*3+2],a)
            else: raise Exception('unsupported %d %d'%(ct,bd))
    return w,h,px
def encode(w,h,px):
    raw=bytearray()
    for y in range(h):
        raw.append(0)
        for x in range(w): raw+=bytes(px[y][x])
    def ch(t,c): return struct.pack('>I',len(c))+t+c+struct.pack('>I',zlib.crc32(t+c)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+ch(b'IDAT',zlib.compress(bytes(raw),9))+ch(b'IEND',b'')
def blank(w,h,c=(0,0,0,0)): return [[c]*w for _ in range(h)]
def paste(dst,W,H,src,sw,sh,ox,oy,scale=1):
    for y in range(sh):
        for x in range(sw):
            a=src[y][x]
            if a[3]==0: continue
            for j in range(scale):
                for i in range(scale):
                    X=ox+x*scale+i; Y=oy+y*scale+j
                    if 0<=X<W and 0<=Y<H: dst[Y][X]=a if a[3]==255 else dst[Y][X]
def sheet(files,out,scale=2,cols=900,bg=(70,78,100,255),pad=6):
    items=[]
    for f in files:
        try: items.append((f,)+decode(f))
        except Exception as e: print('skip',f,e)
    x=pad;y=pad;rowh=0;W=cols;pos=[]
    for f,w,h,px in items:
        sw,sh=w*scale,h*scale
        if x+sw+pad>W: x=pad;y+=rowh+pad;rowh=0
        pos.append((x,y)); x+=sw+pad; rowh=max(rowh,sh)
    H=y+rowh+pad; img=blank(W,H,bg)
    for (f,w,h,px),(x,y) in zip(items,pos): paste(img,W,H,px,w,h,x,y,scale)
    open(out,'wb').write(encode(W,H,img))
    return items

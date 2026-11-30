import sys,os
out=sys.argv[1]; files=sys.argv[2:]
b=b'!<arch>\n'
for f in files:
    d=open(f,'rb').read(); n=os.path.basename(f)
    h=('%-16s%-12s%-6s%-6s%-8s%-10s`\n'%(n,'1795819947','0','0','100644',len(d))).encode()
    assert len(h)==60
    b+=h+d+(b'\n' if len(d)&1 else b'')
open(out,'wb').write(b)

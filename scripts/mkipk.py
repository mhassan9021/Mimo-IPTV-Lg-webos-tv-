import sys,os
def hdr(name,size):
    return ("%-16s%-12d%-6d%-6d%-8s%-10d`\n"%(name,int(os.path.getmtime(name)),0,0,"100644",size)).encode()
out=sys.argv[1]; members=sys.argv[2:]
with open(out,'wb') as f:
    f.write(b"!<arch>\n")          # the ar magic the first version of this script left out
    for m in members:
        size=os.path.getsize(m)
        f.write(hdr(m,size))
        with open(m,'rb') as g: f.write(g.read())
        if size%2: f.write(b"\n")
print("wrote",out,os.path.getsize(out))

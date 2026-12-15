import sys, os

def hdr(name, mtime, size):
    # the ar header is fixed width: 16 + 12 + 6 + 6 + 8 + 10 + 2 = 60 bytes.
    # A name longer than 16 characters (an absolute path, for example) used to
    # overflow the field and shift every later field, which produces a file that
    # transfers fine and unpacks as nothing. That is what broke 0.9.196/0.9.197.
    if len(name) > 16:
        raise SystemExit("ar member name %r is longer than 16 characters; pass a bare name" % name)
    return ("%-16s%-12d%-6d%-6d%-8s%-10d`\n" % (name, int(mtime), 0, 0, "100644", size)).encode()

out = sys.argv[1]
members = sys.argv[2:]
with open(out, "wb") as f:
    f.write(b"!<arch>\n")
    for m in members:
        size = os.path.getsize(m)
        f.write(hdr(os.path.basename(m), os.path.getmtime(m), size))
        with open(m, "rb") as g:
            f.write(g.read())
        if size % 2:
            f.write(b"\n")
print("wrote", out, os.path.getsize(out))

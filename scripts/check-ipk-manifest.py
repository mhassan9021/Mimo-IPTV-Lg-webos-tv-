#!/usr/bin/env python3
"""Fails a webOS package that declares something it does not ship.

0.9.181 to 0.9.194 all refused to install on the TV because packageinfo.json
declared a service while the package carried no usr/palm/services/<id>.service
file. The TV rejects that pair and says nothing useful about why. This check is
run on every ipk before it is published:

    python3 scripts/check-ipk-manifest.py <package-root>

<package-root> is the tree that becomes usr/ inside the ipk. Exit status 1 with
the reason on stderr when the manifest and the files disagree.
"""
import json, os, sys

root = sys.argv[1] if len(sys.argv) > 1 else "."
pkg = os.path.join(root, "usr", "palm", "packages")
apps = os.path.join(root, "usr", "palm", "applications")
problems = []

for pid in sorted(os.listdir(pkg)) if os.path.isdir(pkg) else []:
    path = os.path.join(pkg, pid, "packageinfo.json")
    if not os.path.isfile(path):
        problems.append("missing packageinfo.json for %s" % pid)
        continue
    d = json.load(open(path))
    if d.get("id") != pid:
        problems.append("packageinfo id %r does not match folder %r" % (d.get("id"), pid))
    if not d.get("version"):
        problems.append("packageinfo for %s has no version" % pid)
    svc = d.get("services") or []
    svc_dir = os.path.join(root, "usr", "palm", "services")
    for s in svc:
        name = s.get("name") if isinstance(s, dict) else s
        # webOS installs a service as usr/palm/services/<declared name>/. Older
        # builds of this check appended ".service" to the declared name, which
        # flagged the correct layout as missing.
        cands = [os.path.join(svc_dir, name or pid),
                 os.path.join(svc_dir, "%s.service" % (name or pid))]
        if not any(os.path.isdir(c) or os.path.isfile(c) for c in cands):
            expected = cands[0]
            problems.append("packageinfo declares service %r but %s is not shipped"
                            % (name, os.path.relpath(expected, root)))
    # the app folder must exist for every package and carry the same version
    app_dir = os.path.join(apps, pid)
    if not os.path.isdir(app_dir):
        problems.append("no application folder for %s" % pid)
    else:
        ap = os.path.join(app_dir, "appinfo.json")
        if not os.path.isfile(ap):
            problems.append("no appinfo.json in %s" % os.path.relpath(app_dir, root))
        else:
            a = json.load(open(ap))
            if a.get("version") != d.get("version"):
                problems.append("appinfo version %r does not match packageinfo version %r"
                                % (a.get("version"), d.get("version")))
            for need in ("index.html",):
                if not os.path.isfile(os.path.join(app_dir, need)):
                    problems.append("%s is missing from the app folder" % need)


# ---- the container itself -----------------------------------------------------
# An ar header is 60 fixed bytes: name 16, mtime 12, uid 6, gid 6, mode 8, size 10,
# magic 2. A member name longer than 16 shifts every field and the archive unpacks
# as nothing on the TV while looking fine to a byte comparison of the payload.
def check_container(ipk):
    d = open(ipk, "rb").read()
    if d[:8] != b"!<arch>\n":
        return ["ipk does not start with the ar magic"]
    out, off = [], 8
    while off + 60 <= len(d):
        h = d[off:off + 60]
        if h[58:60] != b"`\n":
            return ["ar member at %d has a broken header: %r" % (off, h[:40])]
        try:
            name = h[0:16].decode("ascii").strip()
            size = int(h[48:58].decode().strip())
        except Exception:
            return ["ar member at %d has unreadable fields: %r" % (off, h[:40])]
        if "/" in name or len(name) > 16:
            out.append("ar member name %r is not a bare name" % name)
        out.append(name)
        off += 60 + size + (size % 2)
    if not out or out[0] != "debian-binary":
        out.append("first ar member is %r, expected debian-binary" % (out[0] if out else None))
    return out

if len(sys.argv) > 2:
    problems.extend(p for p in check_container(sys.argv[2]) if p.startswith(("ar member", "ipk does", "first ar")))

if problems:
    for p in problems:
        print("MANIFEST CHECK FAILED: " + p, file=sys.stderr)
    sys.exit(1)
print("manifest check ok: %s" % ", ".join(sorted(os.listdir(pkg))))

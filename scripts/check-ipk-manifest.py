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
        expected = os.path.join(svc_dir, "%s.service" % (name or pid))
        if not (os.path.isdir(expected) or os.path.isfile(expected)):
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

if problems:
    for p in problems:
        print("MANIFEST CHECK FAILED: " + p, file=sys.stderr)
    sys.exit(1)
print("manifest check ok: %s" % ", ".join(sorted(os.listdir(pkg))))

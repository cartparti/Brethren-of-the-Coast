#!/usr/bin/env python3
"""Stamp a release: sets VERSION in web/index.html, bumps the service-worker cache, and optionally
adds release notes to README.md (inserted above the '- **Treasure expeditions.**' bullet).

  python3 tools/release.py 1.37 [notes.md]

web/index.html is the single source of the game. Edit it directly."""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) < 2: sys.exit(__doc__)
ver = sys.argv[1]; notes = sys.argv[2] if len(sys.argv) > 2 else ''
idx = root / 'web/index.html'; s = idx.read_text()
s2, n = re.subn(r"const VERSION='[\d.]+';", f"const VERSION='{ver}';", s); assert n == 1, 'VERSION constant not found'
idx.write_text(s2)
sw = root / 'web/sw.js'; w = sw.read_text()
m = re.search(r"const CACHE='brethren-v(\d+)'", w); assert m, 'cache name not found'
cache = int(m.group(1)) + 1; sw.write_text(w.replace(m.group(0), f"const CACHE='brethren-v{cache}'"))
if notes:
    rd = root / 'README.md'; R = rd.read_text(); a = '- **Treasure expeditions.**'; assert a in R
    R = R.replace(a, pathlib.Path(notes).read_text().rstrip('\n') + '\n' + a, 1); rd.write_text(R)
print(f'release {ver}, cache brethren-v{cache}')

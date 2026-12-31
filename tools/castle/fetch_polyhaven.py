"""Fetch CC0 textures/models from Poly Haven into a scratch folder (never into the repo).

usage: python3 fetch_polyhaven.py <out_dir> <res> <id> [<id> ...]
Every asset gets its own directory: <out_dir>/<id>/{diff,nor,arm,disp}.jpg
"""
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

UA = {'User-Agent': 'castle-asset-fetch/1.0'}
MAPS = {'diff': ('Diffuse', 'diff', 'Color'), 'nor': ('nor_gl',), 'arm': ('arm',), 'disp': ('Displacement',), 'rough': ('Rough',), 'ao': ('AO',)}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

def fetch(out, res, aid):
    d = os.path.join(out, aid)
    os.makedirs(d, exist_ok=True)
    try:
        files = json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
    except Exception as e:
        return f'{aid}: FAILED {e}'
    got = []
    for name, keys in MAPS.items():
        p = os.path.join(d, name + '.jpg')
        if os.path.exists(p):
            got.append(name); continue
        for k in keys:
            f = files.get(k, {}).get(res, {}).get('jpg')
            if f:
                b = get(f['url'])
                with open(p, 'wb') as h: h.write(b)
                got.append(name); break
    return f'{aid}: {" ".join(got)}'

if __name__ == '__main__':
    out, res, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(lambda a: fetch(out, res, a), ids): print(r, flush=True)

"""Recover only explicitly female Fashion entries from a saved Tencent catalog.

The JavaScript catalog is parsed as quoted data by the coordinator, never run.
This adds research evidence only; it does not mutate an active review catalog.
"""
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import sys
import zlib
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
REPO = ROOT.parent
sys.path.insert(0, str(REPO / 'qq-show-fashion'))
from collect import inspect_swf

OUT = ROOT / 'ai-workspace/workspace/research/official-female-catalog'
OUT.mkdir(parents=True, exist_ok=True)
RAW = OUT / 'raw'
RAW.mkdir(exist_ok=True)
MANIFEST = OUT / 'manifest.json'
LIMIT = 2_000_000
EXPANDED_LIMIT = 8_000_000


def collect():
    source = json.loads((ROOT / 'ai-workspace/workspace/research/iteminfo-list-parsed.json').read_text(encoding='utf-8'))
    families = {}
    for row in source['female']:
        fields = row['fields']
        if fields[13] == '1' and fields[0].isdigit() and int(fields[0]) >= 1_000_000:
            families[fields[0]] = {'id': fields[0], 'name': fields[14], 'sex': 'F',
                                    'declaredLayers': fields[11].split('.'), 'catalogIndex': row['index']}
    jobs = [(family, layer) for family in families.values() for layer in family['declaredLayers'] if layer.isdigit()]

    def recover(job):
        family, layer = job
        item_id = family['id']
        stem = item_id + '-' + layer
        url = f'https://qqshow2-item.qq.com/{int(item_id) % 10}/{stem}.swf'
        record = {'id': stem, 'item': item_id, 'layer': int(layer), 'name': family['name'],
                  'sex': 'F', 'url': url, 'catalogIndex': family['catalogIndex']}
        target = RAW / (stem + '.swf')
        try:
            if target.exists():
                data = target.read_bytes()
            else:
                with urlopen(Request(url, headers={'User-Agent': 'Fashion-local-research/1.0'}), timeout=12) as response:
                    data = response.read(LIMIT + 1)
                if len(data) > LIMIT:
                    raise ValueError('source exceeds research size limit')
            if len(data) < 8 or data[:3] not in (b'FWS', b'CWS'):
                raise ValueError('response is not a supported FWS/CWS research source')
            if int.from_bytes(data[4:8], 'little') > EXPANDED_LIMIT:
                raise ValueError('declared expanded SWF exceeds research limit')
            if data[:3] == b'CWS':
                decoder = zlib.decompressobj()
                expanded = decoder.decompress(data[8:], EXPANDED_LIMIT - 8 + 1)
                if len(expanded) > EXPANDED_LIMIT - 8 or decoder.unconsumed_tail or not decoder.eof:
                    raise ValueError('expanded SWF exceeds limit or is truncated')
            info = inspect_swf(data)
            if not (139 <= info['stage_width'] <= 141 and 219 <= info['stage_height'] <= 227):
                record.update(status='other-stage', swf=info)
                return record
            target.write_bytes(data)
            record.update(status='parsed', bytes=len(data), sha256=sha256(data).hexdigest(), swf=info,
                          raw=str(target.relative_to(ROOT)).replace('\\', '/'))
        except HTTPError as error:
            record.update(status='http-error', httpStatus=error.code)
        except Exception as error:
            record.update(status='unavailable', reason=str(error)[:160])
        return record

    with ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(recover, jobs))
    manifest = {'source': source['url'], 'catalogSha256': sha256((ROOT / 'ai-workspace/workspace/research/iteminfo-list-live.js').read_bytes()).hexdigest(),
                'scope': 'Explicit F / type 1 / million-series entries from the official saved catalog; inspected SWF stage, not played.',
                'families': list(families.values()), 'items': records}
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'families': len(families), 'parts': len(records), 'status': dict(Counter(item['status'] for item in records))}), flush=True)


def export():
    java = shutil.which('java')
    jar = ROOT / 'ai-workspace/native-recovery/toolchain/ffdec/ffdec.jar'
    if not java or not jar.exists():
        raise SystemExit('Existing official FFDec or Java is unavailable')
    command = [java, '-Djava.awt.headless=true', '-Xmx1024m', '-jar', str(jar), '-onerror', 'abort',
               '-ignorebackground', '-select', '1', '-format', 'frame:svg,shape:svg',
               '-export', 'frame,shape', str(OUT / 'extracted'), str(RAW)]
    with (OUT / 'ffdec.log').open('w', encoding='utf-8') as output:
        result = subprocess.run(command, stdout=output, stderr=subprocess.STDOUT, timeout=300, check=False)
    print('FFDec export exit', result.returncode, flush=True)
    if result.returncode:
        raise SystemExit(result.returncode)


if __name__ == '__main__':
    if '--export' in sys.argv:
        export()
    else:
        collect()

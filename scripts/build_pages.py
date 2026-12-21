"""Generate a dependency-free static Pages site from the repository root."""
import argparse
import json
from pathlib import Path
import shutil
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 1_000_000_000
FILES = ('index.html', 'bank.js', 'course-topics.js', '.nojekyll')

def asset(path, magic=None):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f'Missing or non-regular file: {path}')
    if magic:
        with path.open('rb') as fh:
            if not fh.read(len(magic)) == magic:
                raise ValueError(f'Unexpected format (or placeholder): {path}')
    return path

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=Path, default=ROOT/'dist')
    parser.add_argument('--originals-dir', type=Path, help='Optional local PPTX directory (offline edition only)')
    args = parser.parse_args()
    out = args.output.absolute()
    if out.exists() or out.is_symlink():
        parser.error(f'Output already exists: {out}')
    if not out.parent.is_dir():
        parser.error(f'Output parent must exist: {out.parent}')
    for name in ('courseware', 'q', 'scripts', '.github'):
        if (ROOT/name).resolve() in out.resolve().parents:
            parser.error(f'Output cannot be placed inside an input directory: {out}')
    courses = json.loads(asset(ROOT/'courseware'/'catalog.json').read_text('utf-8'))
    if set(courses) != {'ME21', 'ME22', 'ME23', 'ME24', 'ME25'}:
        raise ValueError('Expected the five mechanical drawing decks')
    with tempfile.TemporaryDirectory(prefix='.pages-build-', dir=out.parent) as tmp:
        stage = Path(tmp)/'site'
        stage.mkdir()
        for f in FILES:
            shutil.copyfile(asset(ROOT/f), stage/f)
        (stage/'q').mkdir()
        imgs = sorted((ROOT/'q').glob('*.webp'))
        for f in imgs:
            shutil.copyfile(asset(f, b'RIFF'), stage/'q'/f.name)
        (stage/'slides').mkdir()
        manifest = {}
        for id, entry in courses.items():
            if not isinstance(entry['pages'], int) or entry['pages'] <= 0:
                raise ValueError(f'Invalid page count: {id}')
            pdf = f'{id}.pdf'
            shutil.copyfile(asset(ROOT/'courseware'/pdf, b'%PDF-'), stage/'slides'/pdf)
            manifest[id] = {'pdf': f'slides/{pdf}', 'pages': entry['pages']}
            if args.originals_dir:
                pptx = f'{id}.pptx'
                original = asset(args.originals_dir/f'{entry["title"]}.pptx', b'PK\x03\x04')
                with zipfile.ZipFile(original) as z:
                    if 'ppt/presentation.xml' not in z.namelist():
                        raise ValueError(f'Invalid PPTX: {original}')
                shutil.copyfile(original, stage/'slides'/pptx)
                manifest[id]['pptx'] = f'slides/{pptx}'
        payload = 'const courseAssets = '+json.dumps(manifest, ensure_ascii=False, sort_keys=True)+';\n'
        (stage/'course-assets.js').write_text(payload, encoding='utf-8')
        count = sum(f.stat().st_size for f in stage.rglob('*') if f.is_file())
        if count >= LIMIT:
            raise ValueError(f'Built site exceeds the 1 GB limit: {count} bytes')
        stage.rename(out)
    print(f'Built {len(imgs)} question/feedback images and {len(courses)} decks: {count:,} bytes → {out}')

if __name__ == '__main__':
    main()

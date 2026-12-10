"""Local-only demo preparation. Input via stdin, no uploaded files on disk."""
import sys, io, json, base64, warnings
from PIL import Image, ImageOps
from pypdf import PdfReader

MAX_BYTES = 3 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 16_000_000
warnings.simplefilter('error', Image.DecompressionBombWarning)

def prepare(kind, data):
    if not data or len(data) > MAX_BYTES:
        raise ValueError('size')
    if kind == 'application/pdf':
        if not data.startswith(b'%PDF-'):
            raise ValueError('format')
        doc = PdfReader(io.BytesIO(data), strict=False)
        if doc.is_encrypted:
            raise ValueError('encrypted')
        total = len(doc.pages)
        if not total or total > 5:
            raise ValueError('page limit')
        parts = []
        for n, page in enumerate(doc.pages, 1):
            text = (page.extract_text() or '').strip()
            if not text:
                raise ValueError('no text')
            parts.append(f'[Page {n}]\n{text}')
        text = '\n\n'.join(parts)
        if len(text) > 12000:
            raise ValueError('text limit')
        return {'text': text, 'pages': total}
    with Image.open(io.BytesIO(data), formats=['JPEG', 'PNG']) as img:
        if img.format != {'image/jpeg':'JPEG','image/png':'PNG'}[kind] or getattr(img, 'n_frames', 1) != 1:
            raise ValueError('format')
        if img.width * img.height > 16_000_000:
            raise ValueError('pixels')
        img = ImageOps.exif_transpose(img).convert('RGB')
        img.thumbnail((1600,1600))
        out = io.BytesIO()
        img.save(out, format='JPEG', quality=88)
        return {'image': base64.b64encode(out.getvalue()).decode('ascii')}

if __name__ == '__main__':
    try:
        result = prepare(sys.argv[1], sys.stdin.buffer.read(MAX_BYTES+1))
        print(json.dumps(result, ensure_ascii=True))
    except Exception:
        print('{"error":"unsupported_document"}')
        sys.exit(1)

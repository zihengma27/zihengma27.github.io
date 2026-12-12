"""Reproducible ZIP and detached APK v2 signing. No signing key on CI."""
import base64
import hashlib
import json
import os
import struct
import sys
import zipfile
from pathlib import Path

def assemble(tmp):
    with zipfile.ZipFile(tmp/'base.apk') as base, zipfile.ZipFile(tmp/'payload.apk','w') as out:
        def put(name, data):
            info = zipfile.ZipInfo(name)
            info.compress_type = zipfile.ZIP_STORED if name == 'resources.arsc' else zipfile.ZIP_DEFLATED
            out.writestr(info, data)
        for name in sorted(base.namelist()):
            put(name, base.read(name))
        put('classes.dex', (tmp/'classes.dex').read_bytes())
        for file in [Path(p) for p in ('index.html','app.webmanifest','favicon.svg','sw.js')] + sorted(Path('math').rglob('*')):
            if file.is_file():
                put('assets/www/'+file.as_posix(), file.read_bytes())

def uint(n):
    return struct.pack('<I',n)

def parts(apk):
    # The unsigned ZIP has neither a comment nor ZIP64 extensions.
    end = apk[-22:]
    if end[:4] != b'PK\x05\x06' or end[-2:] != b'\0\0':
        raise ValueError("Unexpected ZIP footer")
    offset, = struct.unpack_from('<I',end,16)
    return apk[:offset],apk[offset:-22],end

def digest(sections):
    chunks = []
    for section in sections:
        for i in range(0,len(section),1048576):
            chunk = section[i:i+1048576]
            chunks.append(hashlib.sha256(b'\xa5'+uint(len(chunk))+chunk).digest())
    return hashlib.sha256(b'\x5a'+uint(len(chunks))+b''.join(chunks)).hexdigest()

def main(action,tmp):
    if action == 'assemble':
        return assemble(tmp)
    sections = parts((tmp/'unsigned.apk').read_bytes())
    value = digest(sections)
    if action == 'digest':
        print("APK content digest",value)
        if 'GITHUB_OUTPUT' in os.environ:
            with open(os.environ['GITHUB_OUTPUT'],'a') as output:
                print('digest='+value,file=output)
        return
    signature = json.loads(Path('android/signature.json').read_text())
    if signature['digest'] != value:
        raise ValueError('Package changed. Sign the new content digest offline.')
    raw, directory, footer = sections
    block = base64.b64decode(signature['block'],validate=True)
    Path('mak.apk').write_bytes(raw + block + directory + footer[:16] + uint(len(raw)+len(block)) + footer[20:])

if __name__ == '__main__':
    main(sys.argv[1],Path(sys.argv[2]))

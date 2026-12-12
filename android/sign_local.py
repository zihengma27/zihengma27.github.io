"""Offline signer on Windows. Keep the DPAPI-protected PFX outside the repository."""
import base64
import ctypes as ct
import datetime as dt
import json
from pathlib import Path
import struct
import sys

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.serialization import pkcs12

class Blob(ct.Structure):
    _fields_ = [('size',ct.c_uint32),('ptr',ct.c_void_p)]

def protect(data, decrypt=False):
    raw = ct.create_string_buffer(data)
    src = Blob(len(data),ct.addressof(raw))
    out = Blob()
    operation = ct.windll.crypt32.CryptUnprotectData if decrypt else ct.windll.crypt32.CryptProtectData
    if not operation(ct.byref(src),None,None,None,None,1,ct.byref(out)):
        raise ct.WinError()
    try:
        return ct.string_at(out.ptr,out.size)
    finally:
        ct.windll.kernel32.LocalFree(ct.c_void_p(out.ptr))

def identity(path, initialize):
    if initialize:
        key = rsa.generate_private_key(public_exponent=65537,key_size=3072)
        name = x509.Name([x509.NameAttribute(x509.oid.NameOID.COMMON_NAME,'mak Android')])
        now = dt.datetime.now(dt.timezone.utc)
        cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name)
                .public_key(key.public_key()).serial_number(x509.random_serial_number())
                .not_valid_before(now-dt.timedelta(days=1)).not_valid_after(now+dt.timedelta(days=365*40))
                .sign(key,hashes.SHA256()))
        pfx = pkcs12.serialize_key_and_certificates(b'mak',key,cert,None,serialization.NoEncryption())
        path.parent.mkdir(exist_ok=True,parents=True)
        with path.open('xb') as f:
            f.write(protect(pfx))
    key,cert,_ = pkcs12.load_key_and_certificates(protect(path.read_bytes(),True),None)
    return key,cert

def length(data):
    return struct.pack('<I',len(data))+data

def block(key,cert,digest):
    # https://source.android.com/docs/security/features/apksigning/v2
    algorithm = struct.pack('<I',0x0103)
    der = serialization.Encoding.DER
    public = cert.public_key().public_bytes(der,serialization.PublicFormat.SubjectPublicKeyInfo)
    data = length(length(algorithm+length(digest)))+length(length(cert.public_bytes(der)))+length(b'')
    signature = key.sign(data,padding.PKCS1v15(),hashes.SHA256())
    cert.public_key().verify(signature,data,padding.PKCS1v15(),hashes.SHA256())
    signer = length(data)+length(length(algorithm+length(signature)))+length(public)
    pair = struct.pack('<I',0x7109871a)+length(length(signer))
    body = struct.pack('<Q',len(pair))+pair
    size = struct.pack('<Q',len(body)+24)
    return size+body+size+b'APK Sig Block 42'

if __name__ == '__main__':
    path = Path(sys.argv[1]).resolve()
    if path.is_relative_to(Path(__file__).resolve().parents[1]):
        sys.exit("Use a private key path outside the checkout")
    digest = bytes.fromhex(sys.argv[2])
    if len(digest)!=32:
        sys.exit('Expected a SHA-256 APK v2 digest')
    key,cert = identity(path,'--init' in sys.argv)
    signature = dict(digest=digest.hex(),certificate=cert.fingerprint(hashes.SHA256()).hex(),
                     block=base64.b64encode(block(key,cert,digest)).decode('ascii'))
    Path(__file__).with_name('signature.json').write_text(json.dumps(signature,indent=2)+'\n',encoding='ascii',newline='\n')
    print('Signer certificate SHA-256', signature['certificate'])

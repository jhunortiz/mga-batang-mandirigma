"""Puts the pieces that aapt2 made (link --proto-format) into an Android App Bundle.
usage: bundle.py <proto apk> <classes.dex> <out.aab>
Layout: developer.android.com/guide/app-bundle/app-bundle-format. BundleConfig follows config.proto of google/bundletool."""
import sys,zipfile
src,dex,out=sys.argv[1:4]
def field(n,b):return bytes([n<<3|2,len(b)])+b # a length-delimited protobuf field, short values only
# bundletool.version = 1.18.3; compression.uncompressed_glob = assets/** (already packed pictures, sound and film)
config=field(1,field(2,b'1.18.3'))+field(3,field(1,b'assets/**'))
place={'AndroidManifest.xml':'base/manifest/AndroidManifest.xml','resources.pb':'base/resources.pb'}
with zipfile.ZipFile(src) as z,zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as o:
    o.writestr('BundleConfig.pb',config);o.write(dex,'base/dex/classes.dex')
    for n in z.namelist():
        if not n.endswith('/'):o.writestr(place.get(n,'base/'+n),z.read(n))

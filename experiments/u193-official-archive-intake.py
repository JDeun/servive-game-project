"""U193 bounded archive intake preflight; no extraction or record values emitted.
Usage: python experiments/u193-official-archive-intake.py --kind KR-SGIS /path/to/original.zip
or --self-test. Not a final schema/CRS/licence/identity or real geography validation.
"""
import argparse
import collections
import hashlib
import io
import json
import pathlib
import stat
import tempfile
import zipfile

KINDS=("KR-BUILDINGS","KR-REGISTER","KR-BUSINESS","KR-SGIS","KR-DEM","KMA-ASOS")
CAP_BYTES=8*1024**3
EXPANDED_CAP=32*1024**3
MAX_ENTRIES=20000
def inspect(path,kind):
    p=pathlib.Path(path)
    n=p.stat().st_size
    if not p.is_file() or n>CAP_BYTES: raise ValueError("not regular file or compressed size cap")
    h=hashlib.sha256()
    with p.open("rb") as f:
        for block in iter(lambda:f.read(1024*1024),b""):h.update(block)
    r={"kind":kind,"bytes":n,"sha256":h.hexdigest(),"status":"preflight_only","source_provenance_and_rights":"unverified","raw_values_logged":False,"actual_package_admitted":False}
    if not zipfile.is_zipfile(p):
        ext=p.suffix.lower()
        if ext not in (".csv",".txt",".xlsx",".shp",".img",".tif",".tiff"):raise ValueError("unsupported standalone extension")
        r.update(container="standalone",extension=ext,sidecar_check="separate files and schema required")
        return r
    with zipfile.ZipFile(p) as z:
        items=z.infolist()
        if len(items)>MAX_ENTRIES or sum(x.file_size for x in items)>EXPANDED_CAP:raise ValueError("archive size/count cap")
        seen=set();exts=collections.Counter();groups={};doc_candidates=0
        for x in items:
            name=x.filename
            q=pathlib.PurePosixPath(name)
            if q.is_absolute() or any(t==".." for t in q.parts) or "\\" in name or ":" in name or not q.parts:raise ValueError("unsafe archive member")
            norm="/".join(q.parts).casefold()
            if norm in seen:raise ValueError("duplicate canonical path")
            seen.add(norm)
            if x.flag_bits&1 or stat.S_ISLNK(x.external_attr>>16):raise ValueError("encrypted or symlink member")
            if x.is_dir():continue
            ext=q.suffix.lower()
            exts[ext or "(none)"]+=1
            stem=str(q.with_suffix("")).casefold()
            if ext in (".shp",".shx",".dbf",".prj",".cpg"):
                groups.setdefault(stem,set()).add(ext)
            if ext in (".pdf",".txt",".hwp",".hwpx",".docx",".xlsx",".md"):doc_candidates+=1
        layers=[s for s in groups.values() if ".shp" in s]
        full=sum({".shp",".shx",".dbf",".prj"}.issubset(s) for s in layers)
        r.update(container="zip_central_directory",entries=len(items),uncompressed_bytes=sum(x.file_size for x in items),extensions=dict(exts),shapefile_layer_candidates=len(layers),shapefile_complete_sidecar_candidates=full,shapefile_encoding_sidecar_candidates=sum(".cpg" in s for s in layers),possible_document_files=doc_candidates,
                 note="directory metadata only; no decompression, CRC verification, CRS/encoding/schema/field rights or geometry validation; documentation file count does not establish licence")
        return r
def selftest():
    with tempfile.TemporaryDirectory() as tmp:
        p=pathlib.Path(tmp)/"fixture.zip"
        with zipfile.ZipFile(p,"w") as z:
            for ext in ("shp","shx","dbf","prj"):z.writestr("synthetic/layer."+ext,b"fixture")
            z.writestr("README.txt","synthetic test")
        a=inspect(p,"KR-SGIS")
        assert a["shapefile_complete_sidecar_candidates"]==1 and a["possible_document_files"]==1 and not a["actual_package_admitted"]
        with zipfile.ZipFile(p,"w") as z:z.writestr("../bad.csv","no")
        try:inspect(p,"KR-BUSINESS")
        except ValueError:pass
        else:raise AssertionError("path traversal accepted")
        with zipfile.ZipFile(p,"w") as z:z.writestr("A.csv","x");z.writestr("a.csv","y")
        try:inspect(p,"KR-BUSINESS")
        except ValueError:pass
        else:raise AssertionError("casefold duplicate accepted")
        p=pathlib.Path(tmp)/"sample.csv";p.write_bytes(b"synthetic")
        assert inspect(p,"KMA-ASOS")["container"]=="standalone"
    print(json.dumps({"study":"U193-intake","fixture_checks":4,"passed":4,"official_files_inspected":0,"actual_package_admitted":False},sort_keys=True))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--self-test",action="store_true")
    p.add_argument("--kind",choices=KINDS)
    p.add_argument("path",nargs="?")
    a=p.parse_args()
    if a.self_test:selftest()
    elif a.kind and a.path:print(json.dumps(inspect(a.path,a.kind),sort_keys=True,ensure_ascii=False))
    else:p.error("provide --self-test or --kind and path")

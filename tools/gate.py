"""Pack the Tripo gate for WebGL 2. Run from the repository root with the original GLB path."""
import io, json, struct, sys
from pathlib import Path

import numpy as np
from PIL import Image

with open(sys.argv[1], "rb") as f:
    magic, version, length, length_json, kind = struct.unpack("<4sIIII", f.read(20))
    assert magic == b"glTF" and version == 2 and kind == 0x4e4f534a
    doc = json.loads(f.read(length_json))
    length_bin, kind = struct.unpack("<II", f.read(8))
    data = f.read(length_bin)

def view(i):
    b = doc["bufferViews"][i]
    start = b.get("byteOffset", 0)
    return data[start:start + b["byteLength"]]

def values(i):
    a = doc["accessors"][i]
    d = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]
    return np.frombuffer(view(a["bufferView"]), d, offset=a.get("byteOffset", 0)).reshape(a["count"], -1)

dest = Path("docs/rig")
mesh = doc["meshes"][0]["primitives"][0]
p, n, uv = [values(mesh["attributes"][a]) for a in ("POSITION", "NORMAL", "TEXCOORD_0")]
idx = values(mesh["indices"])
assert idx.max() < len(p) < 65536 and len(idx) % 3 == 0
# Center on the actual opening, below the heavy lintel.
p = p - [0, .36, 0]
assert np.abs(p).max() < 1
with (dest / "gate.bin").open("wb") as f:
    f.write(struct.pack("<I", len(p)))
    f.write(np.rint(p * 32767).astype("<i2").tobytes())
    f.write(np.rint(n * 127).astype("i1").tobytes())
    f.write(bytes(len(p) % 2))
    f.write(np.rint(uv * 65535).astype("<u2").tobytes())
    f.write(idx.astype("<u2").tobytes())

albedo = Image.open(io.BytesIO(view(doc["images"][0]["bufferView"])))
albedo.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
albedo.save(dest / "gate.webp", quality=90, method=6)

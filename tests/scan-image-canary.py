import os
import subprocess
import sys
import tarfile
import zlib

canary = os.environ["IMAGE_TEST_CANARY"].encode()
expect_present = len(sys.argv) > 2 and sys.argv[2] == "--expect-present"
process = subprocess.Popen(["docker", "image", "save", sys.argv[1]], stdout=subprocess.PIPE)


def scan(stream):
    tail = b""
    found = False
    first = stream.read(65536)
    decompressor = zlib.decompressobj(16 + zlib.MAX_WBITS) if first.startswith(b"\x1f\x8b") else None
    chunk = first
    while chunk:
        data = decompressor.decompress(chunk) if decompressor else chunk
        if canary in tail + data:
            found = True
        tail = (tail + data)[-(len(canary) - 1):]
        chunk = stream.read(65536)
    if decompressor and not decompressor.eof:
        raise RuntimeError("Incomplete compressed image layer")
    return found


try:
    found = False
    with tarfile.open(fileobj=process.stdout, mode="r|") as archive:
        for member in archive:
            if member.isfile():
                found = scan(archive.extractfile(member)) or found
    if process.wait() != 0:
        raise RuntimeError("Could not export image")
except Exception:
    process.kill()
    process.wait()
    raise

if found != expect_present:
    raise SystemExit("Image archive canary check failed.")
print("Image archive canary check passed.")

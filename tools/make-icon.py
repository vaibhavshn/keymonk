"""Makes assets/Keymonk.icns from assets/icon.svg, and from the simpler assets/icon-small.svg at the
smallest size. Needs rsvg-convert. Run from the project folder."""
import struct, subprocess, sys

SIZES = [(b"ic11", 32), (b"ic12", 64), (b"ic07", 128), (b"ic13", 256), (b"ic08", 256), (b"ic14", 512), (b"ic09", 512), (b"ic10", 1024)]
parts = b""
for kind, px in SIZES:
    png = subprocess.run(["rsvg-convert", "-w", str(px), "-h", str(px), "assets/icon-small.svg" if px <= 32 else "assets/icon.svg"], check=True, capture_output=True).stdout
    parts += kind + struct.pack(">I", len(png) + 8) + png
open("assets/Keymonk.icns", "wb").write(b"icns" + struct.pack(">I", len(parts) + 8) + parts)
print("assets/Keymonk.icns", len(parts) + 8, "bytes")

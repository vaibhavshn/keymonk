"""Turns the Lucide SVG icons Keymonk uses into src/icons.blood: each icon as lines and cubic
curves on Lucide's 24-unit grid, drawn as vector strokes. Run from the project folder:
python3 tools/make-icons.py /path/to/lucide-static/icons
"""
import math, re, sys, xml.etree.ElementTree as ET

ICON_DIR = sys.argv[1]
KINDS = [
    "app-window",
    "square-plus",
    "copy-plus",
    "circle-x",
    "folder",
    "link",
    "moon",
    "coffee",
    "monitor-off",
    "sparkles",
    "volume-x",
    "volume-2",
    "volume-1",
    "layout-grid",
    "columns-2",
    "undo-2",
    "camera",
    "terminal",
    "workflow",
    "clipboard",
    "keyboard",
    "search",
    "plus",
    "x",
    "chevron-left",
    "chevron-right",
    "chevron-down",
    "chevrons-up-down",
    "check",
    "circle-check",
    "triangle-alert",
    "info",
    "play",
    "trash-2",
    "pause",
    "settings",
    "shield-check",
    "shield-alert",
    "lightbulb",
    "command",
    "list",
    "user-round",
    "globe",
    "upload",
    "download",
    "file-text",
    "external-link",
    "refresh-cw",
    "lock",
    "corner-down-left",
    "pencil",
    "power",
    "sun",
    "monitor",
    "circle-dot",
    "arrow-right",
    "file",
    "option",
    "arrow-big-up",
    "chevron-up",
    "arrow-left",
    "arrow-up",
    "arrow-down",
    "bell-off",
    "clipboard-paste",
    "scroll-text",
    "layers",
    "code",
    "git-branch",
    "music",
    "message-circle",
    "house",
    "briefcase",
    "star",
]

def arc_to_cubics(x1, y1, rx, ry, phi, fa, fs, x2, y2):
    if rx == 0 or ry == 0: return [("L", x1, y1, x2, y2)]
    phi = math.radians(phi); cp, sp = math.cos(phi), math.sin(phi)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    x1p, y1p = cp * dx + sp * dy, -sp * dx + cp * dy
    rx, ry = abs(rx), abs(ry)
    lam = x1p**2 / rx**2 + y1p**2 / ry**2
    if lam > 1: rx *= math.sqrt(lam); ry *= math.sqrt(lam)
    num = rx*rx*ry*ry - rx*rx*y1p*y1p - ry*ry*x1p*x1p
    den = rx*rx*y1p*y1p + ry*ry*x1p*x1p
    co = math.sqrt(max(0, num / den)) if den else 0
    if fa == fs: co = -co
    cxp, cyp = co * rx * y1p / ry, -co * ry * x1p / rx
    cx = cp * cxp - sp * cyp + (x1 + x2) / 2
    cy = sp * cxp + cp * cyp + (y1 + y2) / 2
    def ang(ux, uy, vx, vy):
        a = math.atan2(ux*vy - uy*vx, ux*vx + uy*vy); return a
    t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
    dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
    if not fs and dt > 0: dt -= 2 * math.pi
    elif fs and dt < 0: dt += 2 * math.pi
    n = max(1, int(math.ceil(abs(dt) / (math.pi / 2) - 1e-9)))
    d = dt / n; out = []
    k = 4 / 3 * math.tan(d / 4)
    for i in range(n):
        a0 = t1 + i * d; a1 = a0 + d
        def pt(a, r=1.0):
            return (cx + rx * math.cos(a) * cp - ry * math.sin(a) * sp, cy + rx * math.cos(a) * sp + ry * math.sin(a) * cp)
        p0 = pt(a0); p3 = pt(a1)
        d0 = (-rx * math.sin(a0) * cp - ry * math.cos(a0) * sp, -rx * math.sin(a0) * sp + ry * math.cos(a0) * cp)
        d1 = (-rx * math.sin(a1) * cp - ry * math.cos(a1) * sp, -rx * math.sin(a1) * sp + ry * math.cos(a1) * cp)
        c1 = (p0[0] + k * d0[0], p0[1] + k * d0[1]); c2 = (p3[0] - k * d1[0], p3[1] - k * d1[1])
        out.append(("C", p0[0], p0[1], c1[0], c1[1], c2[0], c2[1], p3[0], p3[1]))
    return out

def parse_path(d):
    toks = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?", d)
    i = 0; out = []; x = y = sx = sy = 0.0; cmd = None; last_c = None; last_q = None
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    def flag():
        nonlocal i
        t = toks[i]
        if len(t) > 1 and t[0] in "01" and not t.startswith("0."):
            toks[i] = t[1:]; return int(t[0])
        i += 1; return int(float(t))
    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]): cmd = toks[i]; i += 1
        rel = cmd.islower(); C = cmd.upper()
        if C == "Z":
            if (x, y) != (sx, sy): out.append(("L", x, y, sx, sy))
            x, y = sx, sy; last_c = last_q = None; continue
        if C == "M":
            nx, ny = num(), num()
            if rel: nx += x; ny += y
            x, y = sx, sy = nx, ny; cmd = "l" if rel else "L"; last_c = last_q = None; continue
        if C in "LHV":
            if C == "L": nx, ny = num(), num(); nx, ny = (nx + x, ny + y) if rel else (nx, ny)
            elif C == "H": nx = num(); nx = nx + x if rel else nx; ny = y
            else: ny = num(); ny = ny + y if rel else ny; nx = x
            out.append(("L", x, y, nx, ny)); x, y = nx, ny; last_c = last_q = None; continue
        if C in "CS":
            if C == "C": c1 = (num(), num())
            else: c1 = None
            c2 = (num(), num()); p = (num(), num())
            if rel:
                c2 = (c2[0] + x, c2[1] + y); p = (p[0] + x, p[1] + y)
                if c1: c1 = (c1[0] + x, c1[1] + y)
            if c1 is None: c1 = (2 * x - last_c[0], 2 * y - last_c[1]) if last_c else (x, y)
            out.append(("C", x, y, c1[0], c1[1], c2[0], c2[1], p[0], p[1])); last_c = c2; last_q = None; x, y = p; continue
        if C in "QT":
            if C == "Q": q = (num(), num())
            else: q = None
            p = (num(), num())
            if rel:
                p = (p[0] + x, p[1] + y)
                if q: q = (q[0] + x, q[1] + y)
            if q is None: q = (2 * x - last_q[0], 2 * y - last_q[1]) if last_q else (x, y)
            c1 = (x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y)); c2 = (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1]))
            out.append(("C", x, y, c1[0], c1[1], c2[0], c2[1], p[0], p[1])); last_q = q; last_c = None; x, y = p; continue
        if C == "A":
            rx, ry, ph = num(), num(), num(); fa = flag(); fs = flag(); p = (num(), num())
            if rel: p = (p[0] + x, p[1] + y)
            out += arc_to_cubics(x, y, rx, ry, ph, fa, fs, p[0], p[1]); x, y = p; last_c = last_q = None; continue
        raise SystemExit("unknown command " + cmd)
    return out

def circle(cx, cy, r):
    return arc_to_cubics(cx + r, cy, r, r, 0, 0, 1, cx - r, cy) + arc_to_cubics(cx - r, cy, r, r, 0, 0, 1, cx + r, cy)

def shapes(svg):
    root = ET.fromstring(open(svg).read())
    out = []
    for el in root.iter():
        tag = el.tag.split("}")[-1]; g = lambda k, d=0: float(el.get(k, d))
        if tag == "path": out += parse_path(el.get("d"))
        elif tag == "circle": out += circle(g("cx"), g("cy"), g("r"))
        elif tag == "ellipse":
            cx, cy, rx, ry = g("cx"), g("cy"), g("rx"), g("ry")
            out += arc_to_cubics(cx + rx, cy, rx, ry, 0, 0, 1, cx - rx, cy) + arc_to_cubics(cx - rx, cy, rx, ry, 0, 0, 1, cx + rx, cy)
        elif tag == "line": out.append(("L", g("x1"), g("y1"), g("x2"), g("y2")))
        elif tag in ("polyline", "polygon"):
            p = [float(v) for v in re.findall(r"-?\d+\.?\d*", el.get("points"))]; pts = list(zip(p[0::2], p[1::2]))
            if tag == "polygon": pts.append(pts[0])
            for a, b in zip(pts, pts[1:]): out.append(("L", a[0], a[1], b[0], b[1]))
        elif tag == "rect":
            x, y, w, h = g("x"), g("y"), g("width"), g("height"); r = min(g("rx", el.get("ry", 0)), w / 2, h / 2)
            d = f"M{x+r} {y}H{x+w-r}" + (f"A{r} {r} 0 0 1 {x+w} {y+r}" if r else "") + f"V{y+h-r}" + (f"A{r} {r} 0 0 1 {x+w-r} {y+h}" if r else "") + f"H{x+r}" + (f"A{r} {r} 0 0 1 {x} {y+h-r}" if r else "") + f"V{y+r}" + (f"A{r} {r} 0 0 1 {x+r} {y}" if r else "") + "Z"
            out += parse_path(d)
    # Drop zero-length segments.
    return [s for s in out if not (s[0] == "L" and abs(s[1]-s[3]) < 1e-6 and abs(s[2]-s[4]) < 1e-6)] or out

lines = ["namespace keymonk", "",
         "// Keymonk's icons, from Lucide (ISC licence, see assets/LUCIDE-LICENSE.txt), as vector strokes on",
         "// Lucide's 24-unit grid: 0 starts a line (x0 y0 x1 y1), 1 a cubic curve (eight numbers).",
         "// Made by tools/make-icons.py; regenerate after adding an icon.", "",
         "priv fn icon_ops(kind: str) -> Vec<f32> {", "    match kind {"]
for kind in KINDS:
    segs = shapes(f"{ICON_DIR}/{kind}.svg"); nums = []
    for s in segs:
        nums.append(0 if s[0] == "L" else 1); nums += [round(v, 3) for v in s[1:]]
    body = ", ".join(f"{float(v)}" for v in nums)
    lines.append(f'        "{kind}" => [{body}],')
lines += ["        _ => [],", "    }", "}", "",
          "/// Every icon Keymonk can draw.", "priv fn icon_kinds() -> Vec<str> {",
          "    [" + ", ".join(f'"{k}"' for k in KINDS) + "]", "}", ""]
open("src/icons.blood", "w").write("\n".join(lines))
print(len(KINDS), "icons")

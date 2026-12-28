"""Generate original Jay pixel-art sprite sheets (22x26 logical pixels per frame)."""
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H = 22, 26
OUT = Path("app/assets/jay")
PREVIEW_OUT = Path(".preview")
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW_OUT.mkdir(parents=True, exist_ok=True)

PALETTE = {
    "E": (23, 27, 26, 255),     # deep charcoal (outline / suit structure)
    "V": (37, 46, 42, 255),     # dark visor / suit panels
    "W": (232, 237, 229, 255),  # warm white (helmet shell / gloves)
    "M": (84, 122, 84, 255),    # muted green (backpack / trim)
    "G": (159, 232, 112, 255),  # terminal green (eyes / lights)
    "A": (230, 182, 92, 255),   # discovery amber (celebrate sparkles)
}


def new_grid():
    return [["." for _ in range(W)] for _ in range(H)]


def px(g, x, y, c):
    if 0 <= x < W and 0 <= y < H:
        g[y][x] = c


def rect(g, x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px(g, x, y, c)


def ellipse(g, cx, cy, rx, ry, c, x_range=range(W), y_range=range(H)):
    for y in y_range:
        for x in x_range:
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                px(g, x, y, c)


def draw_antenna(g, dx, dy, tilt):
    hx = 10 + dx
    px(g, hx, 2 + dy, "M")
    px(g, hx + tilt, 1 + dy, "G")
    if tilt:
        px(g, hx, 1 + dy, "M")


def draw_helmet(g, dx=0, dy=0, tilt=0, look=0, blink=False):
    draw_antenna(g, dx, dy, tilt)
    # Oversized rounded helmet: charcoal outline, warm-white shell
    ellipse(g, 10.5 + dx, 8.5 + dy, 8.0, 6.2, "E", y_range=range(3 + dy, 15 + dy))
    ellipse(g, 10.5 + dx, 8.5 + dy, 6.9, 5.2, "W", y_range=range(4 + dy, 14 + dy))
    # Side sensor modules
    for sy in (9, 10):
        px(g, 3 + dx, sy + dy, "M")
        px(g, 18 + dx, sy + dy, "M")
    # Dark rounded visor
    visor_rows = {7: (6, 15), 8: (5, 16), 9: (5, 16), 10: (5, 16), 11: (5, 16), 12: (6, 15)}
    for y, (x0, x1) in visor_rows.items():
        rect(g, x0 + dx, y + dy, x1 + dx, y + dy, "V")
    # Expressive terminal-green pixel eyes
    eye_y = 9 + dy
    if blink:
        rect(g, 7 + dx + look, eye_y + 1, 8 + dx + look, eye_y + 1, "G")
        rect(g, 13 + dx + look, eye_y + 1, 14 + dx + look, eye_y + 1, "G")
    else:
        rect(g, 7 + dx + look, eye_y, 8 + dx + look, eye_y + 1, "G")
        rect(g, 13 + dx + look, eye_y, 14 + dx + look, eye_y + 1, "G")


def draw_backpack(g, dy=0):
    # Small utility backpack on Jay's back (left when facing right)
    rect(g, 2, 16 + dy, 4, 16 + dy, "E")
    rect(g, 1, 17 + dy, 1, 20 + dy, "E")
    rect(g, 2, 17 + dy, 3, 20 + dy, "M")
    px(g, 4, 17 + dy, "E")
    px(g, 4, 18 + dy, "E")
    px(g, 4, 19 + dy, "E")
    px(g, 4, 20 + dy, "E")
    rect(g, 2, 21 + dy, 4, 21 + dy, "E")
    # Reflective strip and status pixel
    px(g, 2, 18 + dy, "W")
    px(g, 2, 19 + dy, "W")


def draw_torso(g, dy=0):
    # Rounded compact engineering suit
    rect(g, 7, 15 + dy, 14, 15 + dy, "E")
    rect(g, 5, 16 + dy, 16, 21 + dy, "E")
    rect(g, 6, 16 + dy, 15, 21 + dy, "V")
    rect(g, 7, 22 + dy, 14, 22 + dy, "E")
    # Collar trim
    rect(g, 9, 15 + dy, 12, 15 + dy, "M")
    # Chest module with green core light
    rect(g, 8, 17 + dy, 13, 19 + dy, "E")
    rect(g, 10, 17 + dy, 11, 18 + dy, "G")
    px(g, 9, 18 + dy, "M")
    px(g, 12, 18 + dy, "M")
    # Belt detail
    px(g, 8, 21 + dy, "M")
    px(g, 13, 21 + dy, "M")


def draw_right_arm_down(g, dy=0):
    rect(g, 17, 16 + dy, 18, 19 + dy, "V")
    rect(g, 19, 16 + dy, 19, 20 + dy, "E")
    px(g, 17, 17 + dy, "M")
    rect(g, 17, 20 + dy, 18, 21 + dy, "W")
    px(g, 19, 21 + dy, "E")


def draw_legs(g, dy=0, mode="normal"):
    hip = 23 + dy
    if mode == "normal":
        # Left leg (dark boot with muted-green tread)
        rect(g, 6, hip, 6, 24, "E")
        rect(g, 7, hip, 9, 24, "V")
        rect(g, 10, hip, 10, 24, "E")
        rect(g, 6, 25, 10, 25, "E")
        rect(g, 7, 25, 9, 25, "M")
        # Right leg
        rect(g, 11, hip, 11, 24, "E")
        rect(g, 12, hip, 14, 24, "V")
        rect(g, 15, hip, 15, 24, "E")
        rect(g, 12, 25, 16, 25, "E")
        rect(g, 13, 25, 15, 25, "M")
    elif mode == "left_stride":
        # Left leg lifts forward, right leg plants
        rect(g, 6, 22, 6, 23, "E")
        rect(g, 7, 22, 9, 23, "V")
        rect(g, 10, 22, 10, 23, "E")
        rect(g, 5, 24, 9, 24, "E")
        rect(g, 6, 24, 8, 24, "M")
        rect(g, 11, 22, 11, 24, "E")
        rect(g, 12, 22, 14, 24, "V")
        rect(g, 15, 22, 15, 24, "E")
        rect(g, 12, 25, 16, 25, "E")
        rect(g, 13, 25, 15, 25, "M")
    elif mode == "right_stride":
        # Right leg lifts forward, left leg plants
        rect(g, 6, 22, 6, 24, "E")
        rect(g, 7, 22, 9, 24, "V")
        rect(g, 10, 22, 10, 24, "E")
        rect(g, 6, 25, 10, 25, "E")
        rect(g, 7, 25, 9, 25, "M")
        rect(g, 11, 22, 11, 23, "E")
        rect(g, 12, 22, 14, 23, "V")
        rect(g, 15, 22, 15, 23, "E")
        rect(g, 13, 24, 17, 24, "E")
        rect(g, 14, 24, 16, 24, "M")


def draw_pointing_arm(g, dy=0, raise_=0):
    y = 16 + dy - raise_
    # Shoulder
    rect(g, 17, y, 18, y + 2, "V")
    rect(g, 16, y + 3, 18, y + 3, "E")
    # Extended arm
    rect(g, 19, y, 19, y + 1, "E")
    rect(g, 17, y, 19, y + 1, "V")
    px(g, 17, y, "M")
    rect(g, 17, y - 1, 19, y - 1, "E")
    # Glove + pointing finger
    rect(g, 20, y, 21, y + 1, "W")
    px(g, 21, y - 1, "W")
    px(g, 20, y + 2, "E")
    px(g, 21, y + 2, "E")


def draw_wave_arm(g, dy=0, bob=0):
    y = 10 + dy - bob  # forearm top
    # Shoulder connection
    rect(g, 17, 15 + dy, 18, 16 + dy, "V")
    rect(g, 17, 17 + dy, 19, 17 + dy, "E")
    # Raised forearm (outside helmet silhouette)
    rect(g, 19, y + 2, 20, 16 + dy, "V")
    px(g, 19, y + 4, "M")
    # Outline pixels
    for yy in range(y + 2, 17 + dy):
        px(g, 21, yy, "E")
    # Glove
    rect(g, 19, y - 1, 21, y + 1, "W")
    px(g, 20, y - 2, "W")
    px(g, 19, y - 1, "E")
    px(g, 19, y, "E")
    px(g, 19, y + 1, "E")


def draw_celebrate_arms(g, dy=0, bob=0):
    # Right arm raised
    top_r = 8 + dy - bob
    rect(g, 17, 15 + dy, 18, 16 + dy, "V")
    rect(g, 19, top_r + 2, 20, 16 + dy, "V")
    for yy in range(top_r + 2, 17 + dy):
        px(g, 21, yy, "E")
    rect(g, 19, top_r - 1, 21, top_r + 1, "W")
    px(g, 20, top_r - 2, "W")
    px(g, 19, top_r - 1, "E")
    px(g, 19, top_r, "E")
    px(g, 19, top_r + 1, "E")

    # Left arm raised
    top_l = 9 + dy - bob
    rect(g, 4, 15 + dy, 4, 16 + dy, "V")
    rect(g, 1, top_l + 2, 2, 15 + dy, "V")
    for yy in range(top_l + 2, 16 + dy):
        px(g, 0, yy, "E")
    rect(g, 0, top_l - 1, 2, top_l + 1, "W")
    px(g, 1, top_l - 2, "W")
    px(g, 2, top_l - 1, "E")
    px(g, 2, top_l, "E")
    px(g, 2, top_l + 1, "E")


def draw_sparkles(g, size=1):
    centers = [(1, 2), (20, 2)]
    for cx, cy in centers:
        px(g, cx, cy, "A")
        if size >= 1:
            px(g, cx - 1, cy, "A")
            px(g, cx + 1, cy, "A")
            px(g, cx, cy - 1, "A")
            px(g, cx, cy + 1, "A")


def frame_for(state, i):
    g = new_grid()
    dy = 0
    head_dx = 0
    tilt = 0
    look = 0
    blink = False

    if state == "idle":
        configs = [
            (0, 0, 0, 0, False),
            (0, 0, 1, 0, False),
            (-1, 0, 1, 0, False),
            (-1, 0, 0, 0, False),
            (0, 0, 0, 0, False),
            (0, 0, -1, 0, False),
            (0, 0, 0, 0, True),
            (0, 0, 0, 0, False),
        ]
        dy, head_dx, tilt, look, blink = configs[i]
        draw_backpack(g, dy)
        draw_torso(g, dy)
        draw_legs(g, dy, "normal")
        draw_helmet(g, head_dx, dy, tilt, look, blink)
        draw_right_arm_down(g, dy)
    elif state == "walk":
        configs = [
            (0, "normal", 0, 1, 0),
            (-1, "left_stride", 0, 1, 1),
            (0, "normal", 0, 1, 0),
            (-1, "right_stride", 0, 1, -1),
        ]
        dy, mode, look, tilt, swing = configs[i]
        draw_backpack(g, dy)
        draw_torso(g, dy)
        draw_legs(g, dy, mode)
        draw_helmet(g, 0, dy, tilt, look, False)
        draw_right_arm_down(g, dy)
        # Subtle forward swing of the front arm
        if swing:
            rect(g, 17, 16 + dy, 18, 19 + dy, "V")
    elif state == "curious":
        configs = [
            (0, -1, 0),
            (-1, -1, 1),
            (0, 1, 0),
            (1, 1, -1),
        ]
        head_dx, look, tilt = configs[i]
        draw_backpack(g)
        draw_torso(g)
        draw_legs(g, 0, "normal")
        draw_helmet(g, head_dx, 0, tilt, look, False)
        draw_right_arm_down(g)
    elif state == "pointing":
        configs = [0, 1, 0, 1]
        raise_ = configs[i]
        draw_backpack(g)
        draw_torso(g)
        draw_legs(g, 0, "normal")
        draw_helmet(g, 0, 0, 0, 1, False)
        draw_pointing_arm(g, 0, raise_)
    elif state == "wave":
        configs = [0, 1, 0, 1]
        bob = configs[i]
        tilt = [0, 1, 0, -1][i]
        draw_backpack(g)
        draw_torso(g)
        draw_legs(g, 0, "normal")
        draw_helmet(g, 0, 0, tilt, 0, False)
        draw_wave_arm(g, 0, bob)
    elif state == "celebrate":
        configs = [(0, 0), (-1, 1), (0, 0), (-1, 1)]
        dy, bob = configs[i]
        draw_backpack(g, dy)
        draw_torso(g, dy)
        draw_legs(g, dy, "normal")
        draw_helmet(g, 0, dy, 0, 0, False)
        draw_celebrate_arms(g, dy, bob)
        draw_sparkles(g, 1 if i in (0, 1, 3) else 0)
    return g


STATES = {
    "idle": 8,
    "walk": 4,
    "curious": 4,
    "pointing": 4,
    "wave": 4,
    "celebrate": 4,
}


def render_grid(g, scale=1):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pixels = img.load()
    for y in range(H):
        for x in range(W):
            c = g[y][x]
            if c != ".":
                pixels[x, y] = PALETTE[c]
    return img if scale == 1 else img.resize((W * scale, H * scale), Image.NEAREST)


def main():
    sheets = {}
    frames_by_state = {}
    for state, count in STATES.items():
        sheet = Image.new("RGBA", (W * count, H), (0, 0, 0, 0))
        frames = []
        for i in range(count):
            g = frame_for(state, i)
            frame = render_grid(g, 1)
            frames.append(frame)
            sheet.paste(frame, (i * W, 0))
        sheet.save(OUT / f"jay-{state}.png")
        sheets[state] = sheet
        frames_by_state[state] = frames

    # Preview sheet: 8x nearest-neighbour frames on the portfolio background
    scale = 7
    cols = 8
    cell_w, cell_h = W * scale + 16, H * scale + 16
    label_w = 110
    header_h = 28
    preview = Image.new("RGB", (label_w + cols * cell_w, header_h + len(STATES) * cell_h), (16, 24, 32))
    d = ImageDraw.Draw(preview)
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 16)
        small = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 12)
    except Exception:
        font = ImageFont.load_default()
        small = font
    d.text((12, 6), "JAY / 22x26 logical pixels / 2x display = 44x52", fill=(185, 207, 168), font=small)
    for row, (state, frames) in enumerate(frames_by_state.items()):
        y0 = header_h + row * cell_h
        d.text((12, y0 + cell_h // 2 - 10), f"{state.upper()}", fill=(232, 237, 229), font=font)
        d.text((12, y0 + cell_h // 2 + 10), f"{len(frames)} frames", fill=(141, 158, 147), font=small)
        for col in range(cols):
            x0 = label_w + col * cell_w
            d.rectangle([x0 + 4, y0 + 4, x0 + cell_w - 4, y0 + cell_h - 4], outline=(40, 54, 62), fill=(11, 19, 26))
            if col < len(frames):
                big = frames[col].resize((W * scale, H * scale), Image.NEAREST)
                preview.paste(big, (x0 + 8, y0 + 8), big)
    preview.save(PREVIEW_OUT / "jay_preview.png")

    # Actual-size check: 2x display scale on a dark card
    actual = Image.new("RGB", (6 * 80 + 20, 96), (16, 24, 32))
    da = ImageDraw.Draw(actual)
    da.text((10, 4), "actual display: 44x52 (2x)", fill=(141, 158, 147), font=small)
    for col, (state, frames) in enumerate(frames_by_state.items()):
        big = frames[0].resize((W * 2, H * 2), Image.NEAREST)
        x = 16 + col * 80
        actual.paste(big, (x, 30), big)
        da.text((x, 10), state[:8], fill=(185, 207, 168), font=small)
    actual.save(PREVIEW_OUT / "jay_actual.png")
    print("Wrote sheets to", OUT)
    print("Wrote previews to", PREVIEW_OUT)
    for state, count in STATES.items():
        print(f"  jay-{state}.png  {W * count}x{H}  {count} frames")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Produce crisp, zoomed-in focal screenshots (focus_*.png) from Retina 2x captures
by removing distracting sidebars, top chrome, and edge margins so buttons & Thai text
are large and effortless to read on smartphones and A4 printouts.
"""
import os
import shutil
from PIL import Image, ImageDraw

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC_DIR = os.path.join(ROOT_DIR, 'manual', 'images', 'student_v214')
OUT_DIR = os.path.join(ROOT_DIR, 'manual', 'images', 'student_v214_focus')
PUB_DIR = os.path.join(ROOT_DIR, 'public', 'manuals', 'images')

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(PUB_DIR, exist_ok=True)

# (source_filename, output_filename, crop_box (left, top, right, bottom) or None)
CROPS = [
    ('01_login_desktop.png', 'focus_01_login.png', (460, 50, 2370, 1560)),
    ('02_student_dashboard_desktop.png', 'focus_02_dashboard.png', (0, 0, 2880, 1840)),
    ('03_mobile_dashboard_nav.png', 'focus_03_mobile_nav.png', None),
    ('04_borrow_visual_catalog.png', 'focus_04_catalog.png', (540, 240, 2850, 1810)),
    ('05_borrow_form_safety_subgroup.png', 'focus_05_borrow_form.png', (1040, 0, 2880, 1840)),
    ('06_borrow_list_status.png', 'focus_06_borrow_status.png', (540, 240, 2840, 1810)),
    ('07_borrow_edit_onestop.png', 'focus_07_edit_modal.png', (510, 70, 2370, 1795)),
    ('08_practice_kits.png', 'focus_08_kits.png', (540, 240, 2850, 1620)),
    ('09_practice_timetable.png', 'focus_09_practice_rooms.png', (540, 220, 2850, 1780)),
    ('10_practice_book_fullscreen.png', 'focus_10_practice_book.png', (680, 210, 2720, 1830)),
    ('11_practice_eticket_qr.png', 'focus_11_eticket_qr.png', (960, 260, 2260, 1615)),
    ('12_inventory_student_view.png', 'focus_12_inventory.png', (540, 240, 2840, 1790)),
    ('13_maintenance_report.png', 'focus_13_report.png', (700, 260, 2700, 1820)),
]


def add_rounded_border(im, border_px=4, color=(203, 213, 225)):
    w, h = im.size
    canvas = Image.new('RGB', (w + border_px * 2, h + border_px * 2), color)
    canvas.paste(im, (border_px, border_px))
    return canvas


def main():
    for src_name, out_name, box in CROPS:
        src_path = os.path.join(SRC_DIR, src_name)
        if not os.path.exists(src_path):
            raise FileNotFoundError(f'Missing source screenshot: {src_path}')
        im = Image.open(src_path).convert('RGB')

        # Special clean-up for 01_login_desktop: remove dark PWA toast peeking at bottom-right corner
        if src_name == '01_login_desktop.png':
            im = im.crop(box)
            # Inside cropped image (x=460..2370 => width=1910), PWA banner starts at x>=1570, y>=1415
            draw = ImageDraw.Draw(im)
            draw.rectangle([1565, 1410, im.width, im.height], fill=(242, 251, 249))
            draw.rectangle([1565, 1410, 1765, 1485], fill=(255, 255, 255))
        elif box is not None:
            im = im.crop(box)

        # Optimize max width for crisp web & PDF display (1800px wide for desktop, original for mobile)
        if im.width > 1800:
            ratio = 1800 / im.width
            im = im.resize((1800, int(im.height * ratio)), Image.Resampling.LANCZOS)

        out_path = os.path.join(OUT_DIR, out_name)
        pub_path = os.path.join(PUB_DIR, out_name)
        im.save(out_path, format='PNG', optimize=True)
        shutil.copyfile(out_path, pub_path)
        kb = os.path.getsize(out_path) / 1024
        print(f'✅ {out_name}: {im.size[0]}x{im.size[1]} ({kb:.0f} KB)')


if __name__ == '__main__':
    main()

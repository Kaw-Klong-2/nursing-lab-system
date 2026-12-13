#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generate Reader-Friendly Official Word (.docx) Student User Manual for KUNurse+Lab v2.14.0
- Organized around 5 Most Frequently Used Student Missions + 1-Page Summary Flowchart + Concise Extra & 10 FAQs
- Font: TH Sarabun New 16 pt, Left-aligned (no stretched Thai justify gaps!)
- Zero URLs or developer jargon in prose
- Uses crisp Zoom-Cropped focal screenshots (student_v214_focus/focus_*.png)
- Strictly uses "นิสิต" 100% and ends cleanly at Guidelines & FAQ (no contact box)
"""

import os
import shutil
from docx import Document
from docx.shared import Inches, Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls, qn

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MANUAL_DIR = os.path.join(ROOT_DIR, 'manual')
FOCUS_DIR = os.path.join(MANUAL_DIR, 'images', 'student_v214_focus')
FLOW_DIR = os.path.join(MANUAL_DIR, 'flowcharts', 'student_v214')
KU_SEAL = os.path.join(ROOT_DIR, 'public', 'images', 'ku-seal.png')

VERSION = '2.14.0'
UPDATED_TH = 'ธันวาคม พ.ศ. 2569'
FONT_NAME = 'TH Sarabun New'

TEAL_HEX = '0F766E'
INDIGO_HEX = '4338CA'
SKY_HEX = '0284C7'
ROSE_HEX = 'BE123C'
VIOLET_HEX = '6D28D9'
AMBER_HEX = 'B45309'

TEAL_LIGHT_HEX = 'F0FDFA'
SKY_LIGHT_HEX = 'F0F9FF'
ROSE_LIGHT_HEX = 'FFF1F2'
SLATE_LIGHT_HEX = 'F8FAFC'
BORDER_HEX = 'CBD5E1'

COLOR_DARK = RGBColor(15, 23, 42)
COLOR_MUTED = RGBColor(51, 65, 85)
COLOR_TEAL = RGBColor(15, 118, 110)
COLOR_SKY = RGBColor(3, 105, 161)
COLOR_ROSE = RGBColor(185, 28, 28)
COLOR_WHITE = RGBColor(255, 255, 255)


def set_thai_font(run, size_pt=16, bold=False, italic=False, color=COLOR_DARK):
    run.font.name = FONT_NAME
    run.font.size = Pt(size_pt)
    run.font.bold = bold
    run.font.italic = italic
    if color:
        run.font.color.rgb = color
    rPr = run._r.get_or_add_rPr()
    rFonts = rPr.get_or_add_rFonts()
    for attr in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'):
        rFonts.set(qn(attr), FONT_NAME)


def set_cell_bg(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))


def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(
        parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/>'
            f'<w:right w:w="{right}" w:type="dxa"/>'
            f'</w:tcMar>'
        )
    )


def set_cell_borders(cell, color=BORDER_HEX, sz='6', left_color=None, left_sz=None):
    tcPr = cell._tc.get_or_add_tcPr()
    lc = left_color or color
    ls = left_sz or sz
    tcPr.append(
        parse_xml(
            f'<w:tcBorders {nsdecls("w")}>'
            f'<w:top w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:bottom w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:left w:val="single" w:sz="{ls}" w:space="0" w:color="{lc}"/>'
            f'<w:right w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'</w:tcBorders>'
        )
    )


def add_para(doc, text='', size=16, bold=False, italic=False, color=COLOR_DARK, align=WD_ALIGN_PARAGRAPH.LEFT, space_before=0, space_after=5):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.25
    if text:
        r = p.add_run(text)
        set_thai_font(r, size_pt=size, bold=bold, italic=italic, color=color)
    return p


def add_banner(doc, tag, title, bg_hex=TEAL_HEX, page_break=True):
    if page_break:
        doc.add_page_break()
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_bg(cell, bg_hex)
    set_cell_margins(cell, top=120, bottom=120, left=190, right=190)
    set_cell_borders(cell, color=bg_hex, sz='8')

    p1 = cell.paragraphs[0]
    p1.paragraph_format.space_after = Pt(1)
    set_thai_font(p1.add_run(tag), size_pt=13, bold=True, color=RGBColor(224, 242, 254))

    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    set_thai_font(p2.add_run(title), size_pt=20, bold=True, color=COLOR_WHITE)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(3)


def add_step(doc, num, title, desc):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.left_indent = Cm(0.55)
    p.paragraph_format.first_line_indent = Cm(-0.55)
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.24

    set_thai_font(p.add_run(f'ขั้นตอนที่ {num} — '), size_pt=16, bold=True, color=COLOR_TEAL)
    set_thai_font(p.add_run(f'{title}: '), size_pt=16, bold=True, color=COLOR_DARK)
    set_thai_font(p.add_run(desc), size_pt=16, bold=False, color=COLOR_MUTED)


def add_callout(doc, title, lines_list, kind='tip'):
    bg, border, accent, tcol = TEAL_LIGHT_HEX, '99F6E4', TEAL_HEX, COLOR_TEAL
    if kind == 'danger':
        bg, border, accent, tcol = ROSE_LIGHT_HEX, 'FECDD3', 'DC2626', COLOR_ROSE
    elif kind == 'info':
        bg, border, accent, tcol = SKY_LIGHT_HEX, 'BAE6FD', SKY_HEX, COLOR_SKY

    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_bg(cell, bg)
    set_cell_margins(cell, top=110, bottom=110, left=170, right=150)
    set_cell_borders(cell, color=border, sz='6', left_color=accent, left_sz='24')

    p0 = cell.paragraphs[0]
    p0.paragraph_format.space_after = Pt(2)
    set_thai_font(p0.add_run(title), size_pt=16, bold=True, color=tcol)

    for idx, line in enumerate(lines_list):
        pi = cell.add_paragraph()
        pi.alignment = WD_ALIGN_PARAGRAPH.LEFT
        pi.paragraph_format.space_after = Pt(2 if idx < len(lines_list) - 1 else 0)
        pi.paragraph_format.line_spacing = 1.22
        set_thai_font(pi.add_run(line), size_pt=15.5, color=COLOR_DARK)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)


def add_figure(doc, img_path, caption, width_in=5.8):
    if not os.path.exists(img_path):
        raise FileNotFoundError(f'Missing image: {img_path}')
    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(3)
    p_img.paragraph_format.space_after = Pt(2)
    p_img.paragraph_format.keep_with_next = True
    p_img.add_run().add_picture(img_path, width=Inches(width_in))

    p_cap = doc.add_paragraph()
    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cap.paragraph_format.space_before = Pt(0)
    p_cap.paragraph_format.space_after = Pt(7)
    set_thai_font(p_cap.add_run(caption), size_pt=14, bold=True, italic=True, color=COLOR_MUTED)


def add_table(doc, headers, rows, widths):
    tbl = doc.add_table(rows=len(rows) + 1, cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False

    for j, h in enumerate(headers):
        c = tbl.cell(0, j)
        c.width = Inches(widths[j])
        c.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_bg(c, TEAL_HEX)
        set_cell_margins(c, top=90, bottom=90, left=120, right=120)
        set_cell_borders(c, color=TEAL_HEX, sz='6')
        p = c.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        set_thai_font(p.add_run(h), size_pt=15.5, bold=True, color=COLOR_WHITE)

    for i, row in enumerate(rows):
        bg = SLATE_LIGHT_HEX if i % 2 == 1 else 'FFFFFF'
        for j, val in enumerate(row):
            c = tbl.cell(i + 1, j)
            c.width = Inches(widths[j])
            c.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            set_cell_bg(c, bg)
            set_cell_margins(c, top=85, bottom=85, left=120, right=120)
            set_cell_borders(c, color=BORDER_HEX, sz='4')
            p = c.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.2
            set_thai_font(p.add_run(val), size_pt=15, bold=(j == 0), color=COLOR_DARK if j == 0 else COLOR_MUTED)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)


def build_docx():
    doc = Document()

    for sec in doc.sections:
        sec.page_width = Cm(21.0)
        sec.page_height = Cm(29.7)
        sec.top_margin = Cm(1.8)
        sec.bottom_margin = Cm(1.8)
        sec.left_margin = Cm(2.2)
        sec.right_margin = Cm(1.8)
        sec.different_first_page_header_footer = True

        hdr = sec.header.paragraphs[0]
        hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        set_thai_font(hdr.add_run(f'คู่มือการใช้งานระบบ KUNurse+Lab สำหรับนิสิตพยาบาล (v{VERSION})'), size_pt=12.5, italic=True, color=COLOR_MUTED)

        ftr = sec.footer.paragraphs[0]
        ftr.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_thai_font(ftr.add_run(f'คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ • KUNurse+Lab รุ่น v{VERSION}'), size_pt=12.5, color=COLOR_MUTED)

    normal = doc.styles['Normal']
    normal.font.name = FONT_NAME
    normal.font.size = Pt(16)
    rFonts = normal._element.get_or_add_rPr().get_or_add_rFonts()
    for attr in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'):
        rFonts.set(qn(attr), FONT_NAME)

    # COVER PAGE
    if os.path.exists(KU_SEAL):
        p_seal = doc.add_paragraph()
        p_seal.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_seal.paragraph_format.space_before = Pt(8)
        p_seal.paragraph_format.space_after = Pt(6)
        p_seal.add_run().add_picture(KU_SEAL, width=Inches(1.3))

    add_para(doc, 'คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์', size=20, bold=True, color=COLOR_TEAL, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=10)

    title_tbl = doc.add_table(rows=1, cols=1)
    title_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    title_tbl.autofit = False
    tc = title_tbl.cell(0, 0)
    tc.width = Inches(6.5)
    set_cell_bg(tc, TEAL_LIGHT_HEX)
    set_cell_margins(tc, top=220, bottom=220, left=220, right=220)
    set_cell_borders(tc, color='99F6E4', sz='8', left_color=TEAL_HEX, left_sz='36')

    tp1 = tc.paragraphs[0]
    tp1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tp1.paragraph_format.space_after = Pt(4)
    set_thai_font(tp1.add_run('คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล (KUNurse+Lab)'), size_pt=25, bold=True, color=COLOR_DARK)

    tp2 = tc.add_paragraph()
    tp2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tp2.paragraph_format.space_after = Pt(4)
    set_thai_font(tp2.add_run('สำหรับนิสิตพยาบาลศาสตร์ — ฉบับอ่านง่าย เน้น 5 หัวข้อที่ใช้บ่อย'), size_pt=19.5, bold=True, color=COLOR_TEAL)

    tp3 = tc.add_paragraph()
    tp3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tp3.paragraph_format.space_after = Pt(0)
    set_thai_font(tp3.add_run(f'รุ่นระบบ v{VERSION} • ปรับปรุงล่าสุด {UPDATED_TH}'), size_pt=15.5, italic=True, color=COLOR_MUTED)

    add_para(doc, '', space_after=10)

    add_table(
        doc,
        ['5 หัวข้อหลักที่นิสิตใช้บ่อยที่สุด', 'สรุปสาระสำคัญ'],
        [
            ['หัวข้อที่ 1: เข้าสู่ระบบ & หน้าหลักบนมือถือ', 'ล็อกอินด้วยบัญชี Google (@ku.th) หรือรหัสนิสิต พร้อมดูแถบเตือนวันส่งคืนและเมนูมือถือ 5 ปุ่ม'],
            ['หัวข้อที่ 2: ยืมครุภัณฑ์ & เบิกวัสดุ (ใบเดียวจบ)', 'เลือกอุปกรณ์จากแคตตาล็อกภาพ ระบุกลุ่มย่อย/หมู่เรียน (Sec) และเลือกหุ่นจำลอง (Sim-Lab) หรือคนจริง'],
            ['หัวข้อที่ 3: ติดตามสถานะ แก้ไข และรับ-คืน', 'เข้าใจ 4 สถานะ แก้ไขหรือเพิ่มพ่วงรายการได้ก่อนอนุมัติ เปิด QR Code รับของ และส่งคืนตามกำหนด'],
            ['หัวข้อที่ 4: จองห้องฝึกด้วยตนเอง & QR Check-in', 'เลือกรอบว่าง เพิ่มเพื่อนร่วมกลุ่มฝึก รับบัตรเข้าห้อง (E-Ticket) และสแกนสะสมชั่วโมงฝึก'],
            ['หัวข้อที่ 5: เบิกชุดฝึกสำเร็จรูป (Practice Kits)', 'ค้นหาตามหัตถการแล้วกดขอเบิกอุปกรณ์ครบชุดได้ในคลิกเดียว'],
        ],
        [2.6, 3.9],
    )

    add_para(doc, '', space_after=14)
    add_para(doc, 'กลุ่มผู้ใช้งาน: นิสิตคณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์', size=16, bold=True, color=COLOR_DARK, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=2)
    add_para(doc, 'มาตรฐานการจัดหน้า: ฟอนต์ TH Sarabun New ขนาด 16 pt • ภาพขยายจุดสำคัญปลอดข้อมูลส่วนบุคคล', size=15, color=COLOR_MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=0)

    # PAGE 2: TOC & SUMMARY FLOWCHART
    add_banner(doc, 'สารบัญและแผนภาพสรุป', 'แผนภาพสรุป 5 หัวข้อหลักสำหรับนิสิตในหน้าเดียว', TEAL_HEX, page_break=True)
    add_para(doc, 'แผนภาพด้านล่างสรุปขั้นตอนการใช้งานที่นิสิตใช้บ่อยที่สุดครบทั้ง 5 หัวข้อ ตั้งแต่เข้าสู่ระบบจนถึงการส่งคืนอุปกรณ์และสะสมชั่วโมงฝึกปฏิบัติ')
    add_figure(doc, os.path.join(FLOW_DIR, 'flowchart_summary_1page_v214.png'), 'แผนภาพที่ 1: สรุปขั้นตอน 5 หัวข้อหลักสำหรับนิสิตพยาบาลในหน้าเดียว', width_in=6.2)

    # MISSION 1
    add_banner(doc, 'หัวข้อที่ 1 • เริ่มต้นใช้งานระบบ', 'การเข้าสู่ระบบและใช้งานหน้าหลักบนมือถือ', TEAL_HEX)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_01_login.png'), 'รูปที่ 1.1: หน้าเข้าสู่ระบบ (Sign In) กรอกรหัสนิสิต หรือกดลงชื่อเข้าใช้ด้วย Google (@ku.th)', width_in=5.4)
    add_step(doc, '1', 'เข้าสู่ระบบด้วยบัญชี Google (@ku.th) หรือรหัสนิสิต', 'กดปุ่ม "ลงชื่อเข้าใช้ด้วย Google" ด้วยอีเมล @ku.th หรือกรอกรหัสนิสิต 10 หลักและรหัสผ่าน แล้วกดปุ่มเข้าสู่ระบบ (Sign In)')
    add_step(doc, '2', 'กรณีลืมรหัสผ่านให้ติดต่อผู้ดูแลระบบ', 'หากลืมรหัสผ่านหรือไม่สามารถเข้าสู่ระบบได้ กรุณาติดต่อผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเพื่อช่วยตรวจสอบและรีเซ็ตรหัสผ่านให้')
    doc.add_page_break()
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_02_dashboard.png'), 'รูปที่ 1.2: หน้าหลักของนิสิต แสดงปุ่มทางลัด ปุ่มเปิดคู่มือใช้งาน และกล่องเตือนวันส่งคืนอุปกรณ์', width_in=5.8)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_03_mobile_nav.png'), 'รูปที่ 1.3: มุมมองบนสมาร์ทโฟน พร้อมแถบเมนูด้านล่าง 5 ปุ่มและปุ่มสแกน QR Code กลางจอ', width_in=2.4)
    add_step(doc, '3', 'ดูแถบสีเตือนกำหนดคืนอุปกรณ์บนหน้าหลัก', 'ระบบคำนวณวันคงเหลือให้อัตโนมัติ (สีฟ้า = ยังไม่ครบกำหนด, สีเหลือง = ครบกำหนดวันนี้, สีแดง = เกินกำหนดคืน)')
    add_step(doc, '4', 'ใช้งานสะดวกด้วยแถบเมนูมือถือ 5 ปุ่มด้านล่าง', 'ประกอบด้วย ภาพรวม, ยืม-คืน, ปุ่มกล้องสแกน QR Code ตรงกลางจอ, จองห้อง และเมนูแอปย่อย พร้อมเมนูคู่มือการใช้งานสำหรับนิสิตในแถบด้านซ้าย (Sidebar) ที่เปิดดูได้จากทุกหน้า')

    # MISSION 2
    add_banner(doc, f'หัวข้อที่ 2 • ใช้งานบ่อยมาก (อัปเดตใหม่ v{VERSION})', 'การขอยืมครุภัณฑ์และเบิกวัสดุ (รวมในคำขอเดียว)', INDIGO_HEX)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_04_catalog.png'), 'รูปที่ 2.1: หน้าเลือกอุปกรณ์แบบแคตตาล็อกภาพ เห็นรูปสินค้าจริง จำนวนคงเหลือ และปุ่มกดใส่ตะกร้า', width_in=6.0)
    add_step(doc, '1', 'เลือกอุปกรณ์จากแคตตาล็อกภาพแล้วหยิบใส่ตะกร้า', 'ค้นหาชื่ออุปกรณ์หรือกรองตามหมวดหมู่และห้องจัดเก็บ ระบุจำนวนแล้วกดเพิ่มลงตะกร้า (หรือสลับเป็นแบบตารางรายการได้)')
    add_step(doc, '2', 'ตรวจสอบรายการทั้งหมดในตะกร้า', 'กดแถบตะกร้าด้านขวาเพื่อตรวจรวมรายการครุภัณฑ์ที่ขอยืมและวัสดุสิ้นเปลืองที่ขอเบิกทั้งหมดในใบเดียวกัน')
    doc.add_page_break()
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_05_borrow_form.png'), 'รูปที่ 2.2: แถบตะกร้าด้านขวาสำหรับเลือกรายวิชา กลุ่มย่อย/หมู่เรียน (Sec) และเป้าหมายการใช้งาน หุ่นจำลอง หรือ คนจริง', width_in=4.8)
    add_step(doc, '3', 'เลือกรายวิชา พร้อมกลุ่มย่อยและหมู่เรียน (Sec)', 'ระบบดึงชื่ออาจารย์ประจำวิชาให้อัตโนมัติ จากนั้นเลือกหัวข้อแล็บ/กลุ่มย่อย และหมู่เรียน (Sec) ให้ตรงกับกลุ่มฝึก')
    add_step(doc, '4', 'เลือกเป้าหมายใช้งาน ระบุวันรับ-คืน แล้วกดส่งคำขอ', 'เลือกระหว่างหุ่นจำลอง (Sim-Lab) หรือคนจริง ระบุวัตถุประสงค์ วันนัดรับของ และกำหนดส่งคืน แล้วกดยืนยัน')
    add_callout(
        doc,
        'กฎเหล็กความปลอดภัยผู้ป่วย (Patient Safety): แยกหุ่นจำลองกับคนจริงให้ชัดเจน',
        [
            '• โหมดหุ่นจำลอง (Sim-Lab): สำหรับฝึกซ้อมในห้องแล็บ อนุญาตเบิกวัสดุสิ้นเปลืองสำหรับฝึกซ้อมเพื่อประหยัดงบประมาณคณะ (ติดป้าย "For Simulation Only")',
            '• โหมดคนจริง / คลินิก: ระบบล็อกความปลอดภัย 100% คัดเฉพาะวัสดุสิ้นเปลืองล็อตที่ยังไม่หมดอายุเท่านั้น ห้ามนำวัสดุสิ้นเปลืองสำหรับฝึกหุ่นจำลองไปใช้กับผู้ป่วยจริงโดยเด็ดขาด',
        ],
        kind='danger',
    )

    # MISSION 3
    add_banner(doc, f'หัวข้อที่ 3 • ใช้งานบ่อยมาก (อัปเดตใหม่ v{VERSION})', 'การติดตามสถานะ แก้ไขคำขอ และรับ-คืนอุปกรณ์', SKY_HEX)
    add_table(
        doc,
        ['สถานะคำขอ', 'ความหมายและสิ่งที่นิสิตทำได้'],
        [
            ['รออนุมัติ (สีเหลือง)', 'ส่งคำขอแล้ว รออาจารย์และเจ้าหน้าที่ตรวจ — กดแก้ไขหรือเพิ่มพ่วงรายการยืม-เบิกได้ทันที'],
            ['อนุมัติแล้ว (สีฟ้า)', 'อนุมัติเรียบร้อยแล้ว — เปิดใบยืม/ใบเบิก (QR Code) ไปรับอุปกรณ์หน้าเคาน์เตอร์ตามเวลานัด'],
            ['รับอุปกรณ์แล้ว (สีเขียว)', 'รับอุปกรณ์ไปใช้งานแล้ว — ดูแลรักษาความสะอาดและนำครุภัณฑ์ส่งคืนภายในวันและเวลาที่กำหนด'],
            ['คืนแล้ว (สีเทา)', 'ส่งคืนครุภัณฑ์ครบถ้วนและเจ้าหน้าที่ตรวจรับเรียบร้อย ปิดรายการสมบูรณ์'],
        ],
        [2.0, 4.5],
    )
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_06_borrow_status.png'), 'รูปที่ 3.1: หน้ารายการคำขอ แสดงปุ่มกรองสถานะ ปุ่มแก้ไขสำหรับรายการรออนุมัติ และรายการพ่วงยืม-เบิก', width_in=6.0)
    doc.add_page_break()
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_07_edit_modal.png'), 'รูปที่ 3.2: หน้าต่างแก้ไขคำขอ ปรับจำนวน เปลี่ยนกลุ่มย่อย/Sec และเพิ่มพ่วงรายการยืม-เบิกได้ก่อนอนุมัติ', width_in=5.6)
    add_step(doc, '1', 'แก้ไขหรือเพิ่มพ่วงรายการขณะ "รออนุมัติ"', 'กดปุ่ม "แก้ไข" เพื่อปรับจำนวน เปลี่ยนกลุ่มย่อย/หมู่เรียน (Sec) หรือเพิ่มพ่วงครุภัณฑ์/วัสดุสิ้นเปลืองในคำขอเดียวกันได้โดยไม่ต้องยกเลิกใบเดิม')
    add_step(doc, '2', 'แสดง QR Code หน้าเคาน์เตอร์เพื่อรับอุปกรณ์', 'เมื่อสถานะเป็น "อนุมัติแล้ว" กดเปิดใบยืม/ใบเบิกบนมือถือให้เจ้าหน้าที่สแกนจ่ายอุปกรณ์ได้อย่างรวดเร็ว')
    add_step(doc, '3', 'ทำความสะอาดและส่งคืนครุภัณฑ์ภายในวันและเวลาที่กำหนดส่งคืน', 'ตรวจชิ้นส่วนให้ครบ จัดเก็บลงกล่องตามเดิม ส่งคืนหน้าเคาน์เตอร์ (วัสดุสิ้นเปลืองที่ยังไม่เปิดซองสามารถนำส่งคืนได้) และรอสถานะเปลี่ยนเป็น "คืนแล้ว"')

    # MISSION 4
    add_banner(doc, 'หัวข้อที่ 4 • เตรียมความพร้อมสอบ OSCE', 'การจองห้องฝึกปฏิบัติด้วยตนเองและสแกน QR Check-in', ROSE_HEX)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_09_practice_rooms.png'), 'รูปที่ 4.1: หน้าตารางขอเข้าฝึกปฏิบัติ แสดงห้องที่เปิดให้จองและปฏิทินรอบเวลาว่าง', width_in=5.8)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_10_practice_book.png'), 'รูปที่ 4.2: หน้ากรอกจองรอบฝึกปฏิบัติ เลือกหัตถการ เพิ่มเพื่อนร่วมกลุ่ม และกดยืนยันการจอง', width_in=5.6)
    add_step(doc, '1', 'ตรวจสอบห้องที่เปิดให้จองและรอบเวลาว่าง', 'เข้าเมนู "ขอเข้าฝึกปฏิบัติด้วยตนเอง" ดูห้องที่เปิดรับจองและคลิกเลือกรอบเวลาที่ยังมีที่นั่งว่าง (ป้ายสีเขียว)')
    add_step(doc, '2', 'เลือกหัวข้อหัตถการ รายวิชา และเพิ่มเพื่อนร่วมกลุ่ม', 'ระบุทักษะที่ต้องการฝึก เลือกรายวิชาพร้อมกลุ่มย่อย/หมู่เรียน (Sec) เพิ่มรายชื่อเพื่อนร่วมกลุ่ม (ถ้ามี) แล้วกดยืนยันการจอง')
    doc.add_page_break()
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_11_eticket_qr.png'), 'รูปที่ 4.3: บัตรเข้าห้องปฏิบัติการ (E-Ticket) พร้อม QR Code สำหรับสแกน Check-in หน้าห้องแล็บ', width_in=4.2)
    add_step(doc, '3', 'เปิดบัตรเข้าห้อง (E-Ticket) ที่มี QR Code บนมือถือ', 'เข้าแท็บ "รายการคำขอ & การอนุมัติ" แล้วกดเปิดบัตร E-Ticket เตรียมไว้ก่อนถึงเวลาเข้าฝึก')
    add_step(doc, '4', 'สแกน QR Check-in ก่อนเข้าฝึก และ Check-out เมื่อฝึกเสร็จ', 'มาถึงหน้าห้องก่อนเวลา 5–10 นาที สแกนทั้งตอนเข้าและตอนออกหลังจัดเก็บอุปกรณ์เรียบร้อย เพื่อให้ระบบสะสมชั่วโมงฝึกปฏิบัติให้อัตโนมัติ')

    # MISSION 5
    add_banner(doc, 'หัวข้อที่ 5 • ทางลัดเบิกครบเซ็ตในคลิกเดียว', 'การขอเบิกชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits)', VIOLET_HEX)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_08_kits.png'), 'รูปที่ 5.1: หน้าชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits) แสดงส่วนประกอบในชุดและปุ่มขอยืม/เบิกในคลิกเดียว', width_in=6.0)
    add_step(doc, '1', 'ค้นหาชุดฝึกตามชื่อหัตถการหรือรายวิชา', 'พิมพ์ชื่อหัตถการ เช่น ทำแผลปลอดเชื้อ สวนปัสสาวะ หรือสัญญาณชีพ หรือเลือกจากปุ่มหมวดหมู่ด้านบน')
    add_step(doc, '2', 'ตรวจสอบส่วนประกอบและจำนวนชุดพร้อมจัด', 'ดูรายชื่ออุปกรณ์ครบชุดพร้อมตัวเลขสีเขียวที่ระบุจำนวนชุดที่คลังพร้อมจัดเตรียมให้ได้')
    add_step(doc, '3', 'กดปุ่ม "ขอยืม/เบิกชุดนี้" เพื่อส่งคำขอครบชุด', 'ระบุจำนวนชุด รายวิชา และวันรับ-คืน ระบบจะดึงรายการทั้งหมดเข้าคำขอให้อัตโนมัติ')

    # EXTRA + SAFETY + FAQ
    add_banner(doc, 'การใช้งานเพิ่มเติม & ความปลอดภัยผู้ป่วย', 'เช็กสต็อกล่วงหน้า แจ้งชำรุดผ่าน QR Code และคำถามที่พบบ่อย', AMBER_HEX)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_12_inventory.png'), 'รูปที่ 6.1: หน้าทะเบียนพัสดุ-ครุภัณฑ์ ใช้ตรวจสอบจำนวนพร้อมใช้ล่วงหน้าก่อนยื่นคำขอ', width_in=5.6)
    add_figure(doc, os.path.join(FOCUS_DIR, 'focus_13_report.png'), 'รูปที่ 6.2: หน้าเปิดใบแจ้งซ่อมครุภัณฑ์ แตะเลือกอาการเสียด่วนและแนบรูปถ่ายส่งถึงเจ้าหน้าที่ได้ทันที', width_in=5.4)
    add_callout(
        doc,
        'คำเตือนความปลอดภัยผู้ป่วยสูงสุด (Patient Safety Warning)',
        [
            '• ห้ามนำวัสดุสิ้นเปลืองที่มีป้ายกำกับ "สำหรับฝึกกับหุ่นจำลองเท่านั้น (For Simulation Only)" ไปใช้กับผู้ป่วยจริงบนหอผู้ป่วยหรือในคลินิกโดยเด็ดขาด',
            '• ก่อนทำหัตถการกับผู้ป่วยจริงทุกครั้ง ต้องตรวจสอบวันหมดอายุ สภาพซองปลอดเชื้อ และยืนยันว่าเบิกผ่านโหมด "ใช้งานกับคนจริง / คลินิก" เท่านั้น',
            '• ห้ามเก็บอุปกรณ์ที่ชำรุดหรือชิ้นส่วนไม่ครบลงกล่องโดยไม่แจ้ง ให้แจ้งเจ้าหน้าที่หรือส่งใบแจ้งซ่อมในระบบทันที',
        ],
        kind='danger',
    )

    doc.add_page_break()
    add_banner(doc, 'FREQUENTLY ASKED QUESTIONS', '10 คำถามที่พบบ่อยสำหรับนิสิต (FAQ)', TEAL_HEX, page_break=False)
    faqs = [
        ('1. เข้าสู่ระบบด้วยปุ่ม Google (@ku.th) ไม่ได้ ต้องทำอย่างไร?', 'ตรวจสอบว่าเลือกอีเมล @ku.th ของมหาวิทยาลัย (ไม่ใช่ @gmail.com ส่วนตัว) หากยังเข้าไม่ได้ให้ลองกรอกรหัสนิสิต 10 หลักและรหัสผ่าน หรือแจ้งเจ้าหน้าที่ตรวจสอบสิทธิ์บัญชี'),
        ('2. ลืมรหัสผ่านเข้าสู่ระบบ ต้องทำอย่างไร?', 'หากลืมรหัสผ่านหรือเข้าสู่ระบบไม่ได้ กรุณาติดต่อผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเพื่อช่วยตรวจสอบบัญชีและรีเซ็ตรหัสผ่านให้ (หรือเลือกเข้าสู่ระบบด้วยบัญชี Google @ku.th แทนได้ทันที)'),
        ('3. ทำไมเลือกรายวิชาในหน้ายืม-เบิกไม่เจอวิชาที่กำลังเรียน?', 'ระบบแสดงเฉพาะรายวิชาที่เปิดในภาคเรียนปัจจุบันและมีรายชื่อนิสิตลงทะเบียนอยู่ในระบบ หากไม่พบให้แจ้งอาจารย์ประจำวิชาหรือเจ้าหน้าที่เพิ่มชื่อเข้ารายวิชา'),
        ('4. ช่อง "หัวข้อแล็บ / กลุ่มย่อย" และ "หมู่เรียน (Sec)" จำเป็นต้องเลือกไหม?', 'หากรายวิชามีการแบ่งกลุ่มย่อยหรือหมู่เรียน (Sec) แนะนำให้เลือกให้ตรงกับกลุ่มของตนเองทุกครั้ง เพื่อให้อาจารย์และเจ้าหน้าที่จัดเตรียมอุปกรณ์แยกตามฐานฝึกได้อย่างถูกต้อง'),
        ('5. ส่งคำขอไปแล้วแต่อยากแก้จำนวน หรืออยากเพิ่มเบิกวัสดุพ่วง ทำได้ไหม?', 'ทำได้โดยไม่ต้องยกเลิกใบเดิม หากคำขอยังอยู่ในสถานะ "รออนุมัติ" ให้กดปุ่ม "แก้ไข" เพื่อปรับจำนวน เปลี่ยนวันนัดรับ หรือเพิ่มพ่วงรายการยืม-เบิกในใบเดียวกันได้ทันที'),
        ('6. โหมด "หุ่นจำลอง (Sim-Lab)" กับ "ใช้งานกับคนจริง / คลินิก" ต่างกันอย่างไร?', 'โหมดหุ่นจำลองอนุญาตเบิกวัสดุสิ้นเปลืองสำหรับฝึกซ้อมเพื่อประหยัดงบประมาณคณะ ส่วนโหมดคนจริงจะล็อกความปลอดภัยคัดเฉพาะล็อตที่ยังไม่หมดอายุ 100% เพื่อความปลอดภัยสูงสุดของผู้ป่วย'),
        ('7. จองห้องฝึกปฏิบัติด้วยตนเองแล้ว เพิ่มชื่อเพื่อนมาฝึกด้วยกันได้ไหม?', 'ได้ ในหน้ากรอกจองรอบฝึกปฏิบัติ สามารถพิมพ์ชื่อหรืออีเมลเพื่อเพิ่มเพื่อนร่วมกลุ่มฝึกได้ตามจำนวนที่นั่งว่าง เพื่อให้ทุกคนได้รับบัตร QR Code และชั่วโมงฝึกสะสม'),
        ('8. ลืมสแกน QR Check-in หรือ Check-out หน้าห้องฝึก ต้องทำอย่างไร?', 'การสแกนเข้า-ออกเป็นหลักฐานคำนวณชั่วโมงฝึกสะสมอัตโนมัติ หากลืมสแกนหรือสแกนไม่ติด ให้รีบแจ้งเจ้าหน้าที่ประจำห้องปฏิบัติการในวันนั้นเพื่อบันทึกเวลาให้ถูกต้อง'),
        ('9. เปิดกล้องสแกน QR Code บนมือถือแล้วภาพไม่ขึ้น แก้ไขอย่างไร?', 'ตรวจสอบว่ากดอนุญาตสิทธิ์กล้องให้เบราว์เซอร์ (Safari / Chrome) แล้ว และแนะนำให้เปิดเว็บผ่านเบราว์เซอร์หลักโดยตรงแทนการเปิดผ่านหน้าต่างแชทในแอป LINE'),
        ('10. หากจำเป็นต้องส่งคืนครุภัณฑ์ล่าช้ากว่ากำหนด หรือทำอุปกรณ์ชำรุด ต้องทำอย่างไร?', 'หากต้องการใช้งานต่อให้แจ้งเจ้าหน้าที่ก่อนครบกำหนดคืนเพื่อขอขยายเวลา ส่วนกรณีพบอุปกรณ์ชำรุดให้สแกน QR Code บนตัวเครื่องแล้วกดแจ้งซ่อมพร้อมแนบรูปถ่ายทันที'),
    ]
    add_table(doc, ['คำถามที่พบบ่อย', 'คำตอบ / แนวทางแก้ไข'], faqs, [2.4, 4.1])

    out_thai = os.path.join(MANUAL_DIR, 'คู่มือการใช้งานระบบสำหรับนิสิตพยาบาล_ฉบับสมบูรณ์_v2.14.docx')
    out_ascii = os.path.join(MANUAL_DIR, 'student_user_manual.docx')
    doc.save(out_thai)
    shutil.copyfile(out_thai, out_ascii)
    kb = os.path.getsize(out_thai) / 1024
    print(f'✅ Generated Reader-Friendly Word Manual: {os.path.basename(out_thai)} ({kb:.0f} KB)')
    print(f'✅ Synced canonical alias: {os.path.basename(out_ascii)}')


if __name__ == '__main__':
    build_docx()

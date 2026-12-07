#!/usr/bin/env python3
# 說明中心截圖整理：裁切、個資打馬賽克、加綠框與編號，輸出 WebP（寬度最多 1600px）
#
# 用法：python tools/shots.py <規格.json> <輸出資料夾>
# 規格是一個陣列，每一項：
#   { "src": "原圖路徑", "out": "輸出檔名（不含副檔名）",
#     "crop":   [x0, y0, x1, y1],              先裁切（之後的座標都以裁切後為準）
#     "mosaic": [[x0, y0, x1, y1], ...],       打馬賽克（帳號名稱、頭像、Credit／Gem 餘額、網址列、Email 等）
#     "boxes":  [[x0, y0, x1, y1], ...],       綠色圓角框
#     "badges": [[x, y, "1"], ...],            綠底黑字的圓形編號（1、2、3 或 A、B）
#     "badgeSize": 17 }                        編號半徑，小圖用 14
# 座標是原圖的像素（用看圖軟體或 Read 工具看到的尺寸）。
# 輸出：每張的檔名與寬高比（上傳到編輯後台時要帶 ratio）
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

GREEN = (0, 254, 0)  # 和平台截圖原本的框同色
FONTS = [r'C:\Windows\Fonts\arialbd.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']


def font(size):
    for f in FONTS:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def mosaic(im, box, block=12):
    x0, y0, x1, y1 = box
    r = im.crop(box)
    w, h = r.size
    r = r.resize((max(1, w // block), max(1, h // block)), Image.BILINEAR).resize((w, h), Image.NEAREST)
    im.paste(r, (x0, y0))


def main():
    spec, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    result = []
    for s in json.load(open(spec, encoding='utf-8')):
        im = Image.open(s['src']).convert('RGB')
        if s.get('crop'):
            im = im.crop(tuple(s['crop']))
        for b in s.get('mosaic', []):
            mosaic(im, tuple(b))
        d = ImageDraw.Draw(im)
        for b in s.get('boxes', []):
            d.rounded_rectangle(tuple(b), radius=8, outline=GREEN, width=4 if im.width > 800 else 3)
        r = s.get('badgeSize', 17)
        for x, y, label in s.get('badges', []):
            d.ellipse((x - r, y - r, x + r, y + r), fill=GREEN, outline=(0, 0, 0), width=2)
            d.text((x, y + 1), str(label), font=font(int(r * 1.15)), fill=(0, 0, 0), anchor='mm')
        if im.width > 1600:
            im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        im.save(os.path.join(out, s['out'] + '.webp'), 'WEBP', quality=88, method=6)
        result.append({'out': s['out'] + '.webp', 'width': im.width, 'height': im.height, 'ratio': round(im.width / im.height, 4)})
    print(json.dumps(result, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()

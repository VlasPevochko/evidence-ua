#!/usr/bin/env python3
"""Легкі копії картинок лінзи «Обери напрям» на головній (аудит головної 2027-01-01, рішення власника «Всі пункти»).

Що й навіщо:
- шість кружечків напрямів у ядрі лінзи показуються розміром 44–52 px, а вантажили картини 1200 px (по 16–54 КБ):
  тут квадрат із центру картини (так само кадрує object-fit: cover з object-position 50% 50%) розміром 120 px;
- ядро лінзи (900 px, з прозорістю) показується ≈230 px на телефоні й 413 px на комп'ютері: копії 480 і 840 px для srcset;
- туманність лінзи (1440 px) показується ≈400 px на телефоні й 680 px на комп'ютері: копії 800 і 1360 px для srcset.
Оригінали не змінюються. Повторний запуск дає ті самі файли.

    python3 scripts/make-home-lens-images.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'

# Та сама таблиця, що й `images` у src/platform/home-directions.mjs.
PEEKS = {
    'muscle': 'muscle-v1-cosmic', 'cell': 'cell-v1-cosmic', 'nutrition': 'nutrition-v1-cosmic',
    'supplements': 'supplements-v1-cosmic', 'movement': 'movement-v2-cosmic', 'sleep': 'sleep-v2-cosmic',
}
PEEK_SIZE = 120  # 52 px на комп'ютері × 2 для чітких екранів, із запасом
RESIZES = [('home-lens-core.webp', 'home-lens-core-480.webp', 480), ('home-lens-core.webp', 'home-lens-core-840.webp', 840),
           ('home-lens-nebula.webp', 'home-lens-nebula-800.webp', 800), ('home-lens-nebula.webp', 'home-lens-nebula-1360.webp', 1360)]


def peek_thumbs():
    for area, art in PEEKS.items():
        image = Image.open(DIST / f'card-art-{art}.webp').convert('RGB')
        side = min(image.size)
        left, top = (image.width - side) // 2, (image.height - side) // 2
        square = image.crop((left, top, left + side, top + side)).resize((PEEK_SIZE, PEEK_SIZE), Image.LANCZOS)
        square.save(DIST / f'home-lens-peek-{area}.webp', 'WEBP', quality=82, method=6)


def smaller_copies():
    for source, target, width in RESIZES:
        image = Image.open(DIST / source)
        height = round(image.height * width / image.width)
        small = image.resize((width, height), Image.LANCZOS)
        small.save(DIST / target, 'WEBP', quality=80, method=6)


if __name__ == '__main__':
    peek_thumbs()
    smaller_copies()
    for path in sorted(DIST.glob('home-lens-*.webp')):
        print(path.name, Image.open(path).size, path.stat().st_size // 1024, 'KB')

#!/usr/bin/env python3
"""Фото страв на картках дієт (рішення власника 2026-12-12: продукти на малюнках мають бути реалістичні, фото з Canva й Figma).

Кожна картка дієти показує фото тарілки, складеної за переліком продуктів своєї дієти. Фото згенеровані в акаунтах власника:
середземноморська, DASH, кетогенна, низьковуглеводна й високобілкова в Canva, вегетаріанська, веганська й інтервальне голодування у Figma.
Середземноморське фото власник обрав сам (разом із маленьким келихом вина в куті, «лишити як є»).

Джерела: src/nutrition-diets/photos/<id>.jpg (id як у src/nutrition-diets/catalog.mjs). Замінити фото = покласти свій jpg під тим самим ім'ям
і запустити скрипт. Скрипт обрізає краї до 4:3 по центру й зменшує до 960 × 720; зміст не змінюється.
Результат: dist/diet-photos/<id>.webp (закомічено). Тло фото світле дерево, тож одна картинка йде в обидві палітри.

Допоміжний інструмент автора: потрібен Pillow. Збірка сайту його не запускає.
Запуск з кореня репозиторію: python3 scripts/make-diet-photos.py
Перевіряє tests/nutrition-diet-photos.test.mjs (фото є для кожної дієти, розмір 960 × 720, кожен файл легший за 140 КБ).
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / 'src' / 'nutrition-diets' / 'photos'
OUT = ROOT / 'dist' / 'diet-photos'
SIZE = (960, 720)
QUALITY = 70  # кожен файл лишається легким (< 140 КБ)


def photo(image: Image.Image) -> Image.Image:
    image = image.convert('RGB')
    w, h = image.size
    target = SIZE[0] / SIZE[1]
    if w / h > target:  # ширше за 4:3: зрізати боки
        cw = round(h * target)
        left = (w - cw) // 2
        image = image.crop((left, 0, left + cw, h))
    elif w / h < target:  # вище за 4:3: зрізати верх і низ
        ch = round(w / target)
        top = (h - ch) // 2
        image = image.crop((0, top, w, top + ch))
    return image.resize(SIZE, Image.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for source in sorted(SOURCES.glob('*.jpg')):
        target = OUT / f'{source.stem}.webp'
        with Image.open(source) as image:
            photo(image).save(target, 'WEBP', quality=QUALITY, method=6)
        print(f'{target.relative_to(ROOT)}: {target.stat().st_size // 1024} КБ')


if __name__ == '__main__':
    main()

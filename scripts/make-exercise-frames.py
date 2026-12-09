#!/usr/bin/env python3
"""Кадри з відео для карток бібліотеки вправ (рішення власника 2026-12-09: «2 варіант», «треба кадр з відео»).

Картка вправи в колоді показує кадр із відео автора. Відео вертикальні, а обкладинка YouTube (maxresdefault, 1280 × 720) кладе вертикальний
кадр посередині й заповнює боки розмитою копією. Тому з обкладинки вирізається середня смуга 9:16 (405 × 720), тобто сам кадр без розмитих боків.
Якщо власник надішле власний кадр (знімок екрана, будь-яке вертикальне зображення), його кладуть замість обкладинки під тим самим ім'ям:
вертикальне зображення не обрізається з боків, а лише зменшується до висоти 720.

Джерела: src/exercises/frames/<videoId>.jpg. Це обкладинки власних відео автора (усі 12 відео опубліковані на його каналі),
завантажені 2026-12-09 з i.ytimg.com з дозволу власника; зміст не змінюється, лише обрізання й стиснення.
Результат: dist/exercise-frames/<videoId>.webp (закомічено). Сайт нічого не вантажить із YouTube до натискання: кадри лежать на самому сайті.

Допоміжний інструмент автора: потрібен Pillow. Збірка сайту його не запускає.
Запуск з кореня репозиторію: python3 scripts/make-exercise-frames.py
Перевіряє tests/exercise-library.test.mjs (кадр є для кожного відео бібліотеки й лишається легким).
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / 'src' / 'exercises' / 'frames'
OUT = ROOT / 'dist' / 'exercise-frames'
HEIGHT = 720
QUALITY = 74  # кожен файл лишається легким (< 70 КБ)


def frame(image: Image.Image) -> Image.Image:
    image = image.convert('RGB')
    w, h = image.size
    if w > h:  # обкладинка YouTube: вертикальний кадр посередині
        strip = round(h * 9 / 16)
        left = (w - strip) // 2
        image = image.crop((left, 0, left + strip, h))
    if image.height != HEIGHT:
        image = image.resize((round(image.width * HEIGHT / image.height), HEIGHT), Image.LANCZOS)
    return image


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    for source in sorted(SOURCES.glob('*.jpg')):
        target = OUT / f'{source.stem}.webp'
        frame(Image.open(source)).save(target, 'WEBP', quality=QUALITY, method=6)
        made.append((target.name, target.stat().st_size))
    for name, size in made:
        print(f'{name}: {size // 1024} КБ')
    print(f'Кадрів: {len(made)}')


if __name__ == '__main__':
    main()

"""Render one allowlisted archive page for the MathPrep viewer."""

import sys

import fitz


with fitz.open(sys.argv[1]) as paper:
    page = paper[int(sys.argv[2]) - 1]
    scale = min(2, 1450 / max(page.rect.width, page.rect.height))
    image = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
    sys.stdout.buffer.write(image.tobytes("png"))

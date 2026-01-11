#!/usr/bin/env python3
"""
Create a simple 256x256 Windows icon
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_simple_icon():
    """Create a single 256x256 icon"""
    size = 256

    # Create image
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw background
    margin = size // 10
    draw.rounded_rectangle(
        [(margin, margin), (size - margin, size - margin)],
        radius=size // 6,
        fill=(0, 122, 204, 255)
    )

    # Draw overlay
    margin2 = size // 4
    draw.rounded_rectangle(
        [(margin2, margin2), (size - margin2, size - margin2)],
        radius=size // 8,
        fill=(14, 99, 156, 255)
    )

    # Add text
    try:
        font_size = size // 6
        font = ImageFont.truetype("arial.ttf", font_size)
    except:
        font = ImageFont.load_default()

    text = "AI\nIDE"
    bbox = draw.textbbox((0, 0), text, font=font, align='center')
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    x = (size - text_width) // 2
    y = (size - text_height) // 2

    # Draw shadow
    shadow_offset = 3
    draw.text((x + shadow_offset, y + shadow_offset), text, fill=(0, 0, 0, 128), font=font, align='center')
    draw.text((x, y), text, fill=(255, 255, 255, 255), font=font, align='center')

    build_dir = os.path.join(os.path.dirname(__file__), 'build')

    # Save as 256x256 PNG first
    png_path = os.path.join(build_dir, 'icon_256.png')
    img.save(png_path, 'PNG')
    print(f"Created: {png_path}")

    # Save as ICO (single 256x256 icon)
    ico_path = os.path.join(build_dir, 'icon.ico')
    img.save(ico_path, format='ICO', sizes=[(256, 256)])
    print(f"Created: {ico_path} (256x256)")

if __name__ == "__main__":
    create_simple_icon()

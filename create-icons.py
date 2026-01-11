#!/usr/bin/env python3
"""
Create placeholder application icons for the AI Code IDE
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, output_path):
    """Create a simple icon with AI Code IDE text"""
    # Create image with gradient-like background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw rounded rectangle background
    margin = size // 10
    draw.rounded_rectangle(
        [(margin, margin), (size - margin, size - margin)],
        radius=size // 6,
        fill=(0, 122, 204, 255)  # Blue color
    )

    # Draw smaller overlay
    margin2 = size // 4
    draw.rounded_rectangle(
        [(margin2, margin2), (size - margin2, size - margin2)],
        radius=size // 8,
        fill=(14, 99, 156, 255)  # Darker blue
    )

    # Add text
    try:
        font_size = size // 6
        font = ImageFont.truetype("arial.ttf", font_size)
    except:
        font = ImageFont.load_default()

    text = "AI\nIDE"

    # Get text bounding box
    bbox = draw.textbbox((0, 0), text, font=font, align='center')
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Center text
    x = (size - text_width) // 2
    y = (size - text_height) // 2

    # Draw text with shadow
    shadow_offset = size // 100 + 1
    draw.text((x + shadow_offset, y + shadow_offset), text, fill=(0, 0, 0, 128), font=font, align='center')
    draw.text((x, y), text, fill=(255, 255, 255, 255), font=font, align='center')

    # Save
    img.save(output_path, 'PNG')
    print(f"Created: {output_path} ({size}x{size})")

def main():
    """Create all required icons"""
    build_dir = os.path.join(os.path.dirname(__file__), 'build')
    os.makedirs(build_dir, exist_ok=True)

    print("Creating application icons...")
    print("-" * 50)

    # Create base PNG icon (512x512)
    icon_512 = os.path.join(build_dir, 'icon.png')
    create_icon(512, icon_512)

    # Create smaller sizes for Windows ICO
    sizes = [16, 32, 48, 64, 128, 256]
    temp_images = []

    for size in sizes:
        temp_path = os.path.join(build_dir, f'icon_{size}.png')
        create_icon(size, temp_path)
        temp_images.append(temp_path)

    # Create Windows ICO file
    print("-" * 50)
    print("Creating Windows .ico file...")
    try:
        images = [Image.open(path) for path in temp_images]
        ico_path = os.path.join(build_dir, 'icon.ico')
        images[0].save(
            ico_path,
            format='ICO',
            sizes=[(img.width, img.height) for img in images],
            append_images=images[1:]
        )
        print(f"Created: {ico_path}")

        # Clean up temp files
        for temp_path in temp_images:
            os.remove(temp_path)

    except Exception as e:
        print(f"Warning: Could not create .ico file: {e}")
        print("You can use an online converter later.")

    print("-" * 50)
    print("Icon creation complete!")
    print(f"\nFiles created in: {build_dir}")
    print("- icon.png (512x512) - for Linux")
    print("- icon.ico - for Windows")
    print("\nNote: For macOS .icns file, use online converter:")
    print("https://cloudconvert.com/png-to-icns")

if __name__ == "__main__":
    main()

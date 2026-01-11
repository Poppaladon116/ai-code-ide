# Build Resources

This directory contains resources needed for building installers.

## Application Icons

You need to add the following icon files to this directory before building:

### Windows
- **icon.ico**: Windows icon file (256x256 pixels recommended)
  - Should contain multiple resolutions: 16x16, 32x32, 48x48, 256x256

### macOS
- **icon.icns**: macOS icon file
  - Should contain multiple resolutions from 16x16 to 1024x1024

### Linux
- **icon.png**: Linux icon file (512x512 pixels recommended)

## How to Create Icons

You can use online tools or desktop applications to convert PNG images to the required formats:

### Online Tools
- **Windows (.ico)**: https://convertio.co/png-ico/
- **macOS (.icns)**: https://cloudconvert.com/png-to-icns
- **Linux (.png)**: Just use a high-resolution PNG (512x512 or larger)

### Command Line Tools
- **macOS**: Use `iconutil` (built-in on macOS)
- **Cross-platform**: Use ImageMagick or other image conversion tools

## Icon Guidelines

- Use a simple, recognizable design
- Ensure good contrast for visibility
- Test at small sizes (16x16, 32x32)
- Use transparent backgrounds
- Keep design consistent across platforms

## Default Icon

For development/testing, you can use a simple placeholder:
- Create a 512x512 PNG with your app's initials or logo
- Convert to the required formats using the tools mentioned above

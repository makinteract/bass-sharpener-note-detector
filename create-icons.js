const png2icons = require('png2icons');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const sharp = require('sharp');

// Convert SVG to PNG with transparency using sharp
console.log('Converting SVG to PNG with transparency...');
async function convertSVG() {
  try {
    const svgBuffer = fs.readFileSync(
      path.join(__dirname, 'resources', 'icon.svg')
    );
    await sharp(svgBuffer)
      .resize(1024, 1024)
      .png()
      .toFile(path.join(__dirname, 'resources', 'icon.png'));
    console.log('✓ Created transparent PNG with sharp');
    return true;
  } catch (error) {
    console.log('⚠️  sharp conversion failed, trying alternative method');
    try {
      execSync(
        'cd resources && qlmanage -t -s 1024 -o . icon.svg 2>/dev/null && mv icon.svg.png icon.png',
        { stdio: 'inherit' }
      );
      console.log('✓ Created PNG with qlmanage');
      return true;
    } catch (err) {
      console.log('Note: Using existing icon.png');
      return false;
    }
  }
}

// Run the async conversion and wait for it
(async () => {
  await convertSVG();

  const input = fs.readFileSync(path.join(__dirname, 'resources', 'icon.png'));

  // Convert to ICO (Windows) - preserving transparency
  const ico = png2icons.createICO(input, png2icons.BICUBIC, 0, true, true);
  fs.writeFileSync(path.join(__dirname, 'resources', 'icon.ico'), ico);
  console.log('✓ Created icon.ico (with transparency)');

  // Convert to ICNS (macOS) using native iconutil for proper transparency
  console.log('Creating ICNS with native iconutil...');
  try {
    const iconsetPath = path.join(__dirname, 'resources', 'icon.iconset');

    // Create iconset directory
    if (!fs.existsSync(iconsetPath)) {
      fs.mkdirSync(iconsetPath);
    }

    // Generate all required sizes using sips (preserves transparency)
    const sizes = [
      { size: 16, scale: 1 },
      { size: 16, scale: 2 },
      { size: 32, scale: 1 },
      { size: 32, scale: 2 },
      { size: 128, scale: 1 },
      { size: 128, scale: 2 },
      { size: 256, scale: 1 },
      { size: 256, scale: 2 },
      { size: 512, scale: 1 },
      { size: 512, scale: 2 },
    ];

    sizes.forEach(({ size, scale }) => {
      const actualSize = size * scale;
      const filename =
        scale === 1
          ? `icon_${size}x${size}.png`
          : `icon_${size}x${size}@2x.png`;
      execSync(
        `sips -z ${actualSize} ${actualSize} resources/icon.png --out resources/icon.iconset/${filename} >/dev/null 2>&1`
      );
    });

    // Convert iconset to icns using iconutil (preserves transparency perfectly)
    execSync('iconutil -c icns resources/icon.iconset -o resources/icon.icns');

    // Clean up iconset directory
    execSync('rm -rf resources/icon.iconset');

    console.log('✓ Created icon.icns (with transparency using iconutil)');
  } catch (error) {
    console.log('⚠️  iconutil failed, falling back to png2icons');
    const icns = png2icons.createICNS(input, png2icons.BICUBIC, 0);
    fs.writeFileSync(path.join(__dirname, 'resources', 'icon.icns'), icns);
    console.log('✓ Created icon.icns (with transparency)');
  }

  console.log('\n✨ All icon files created successfully with transparency!');
})();

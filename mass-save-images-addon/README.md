# Mass Save Images - Firefox Addon

A Firefox browser extension that allows you to mass download all images from the current webpage with drag-to-select functionality and improved WebP/animated image support.

## Features

- **Mass Download**: Download all images from the current page with a single click
- **Drag Selection Mode**: Draw a box around specific images you want to save
- **WebP & Animated Image Support**: Properly handles WebP, animated WebP, GIF, and other formats using blob fetching
- **Filter by Size**: Option to only download images larger than 10KB (skip tiny icons/thumbnails)
- **Skip Duplicates**: Automatically skip duplicate image URLs
- **Custom Filename Prefix**: Set your own prefix for downloaded files
- **Background Image Detection**: Also detects images used as CSS backgrounds
- **Real-time Status**: Shows download progress and completion status
- **MIME Type Detection**: Automatically detects correct file extension from content type

## Installation

### Temporary Installation (for testing)

1. Open Firefox and navigate to `about:debugging`
2. Click on "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on..."
4. Navigate to the `mass-save-images-addon` folder
5. Select the `manifest.json` file
6. The addon will be installed temporarily (will be removed when Firefox closes)

### Permanent Installation

To install permanently, you'll need to:

1. Package the addon as a `.xpi` file
2. Sign it through Firefox Add-ons Developer Hub
3. Or use Firefox ESR/Developer Edition with appropriate preferences

To package:
```bash
cd mass-save-images-addon
zip -r ../mass-save-images.xpi *
```

## Usage

### Save All Images
1. Navigate to any webpage with images
2. Click the Mass Save Images icon in your toolbar
3. Review the number of images found
4. Configure options:
   - **Only images > 10KB**: Filter out small images
   - **Skip duplicates**: Avoid downloading the same image twice
   - **Filename prefix**: Custom prefix for saved files
5. Click "Save All Images" to start downloading

### Drag Select Mode (NEW!)
1. Click the "🖱️ Drag Select Mode: OFF" button to enable selection mode
2. The button will turn red and show "ON"
3. Go back to the webpage
4. Click and drag to draw a selection box around the images you want
5. Images in the selection area will be highlighted with a blue outline
6. Release the mouse to finalize selection
7. Open the popup again and click "Save Selected Only"
8. Click the toggle button again to disable selection mode when done

## File Structure

```
mass-save-images-addon/
├── manifest.json      # Extension manifest (configuration)
├── popup.html         # Popup UI interface
├── popup.js           # Popup logic and download handling
├── content.js         # Content script to detect images and handle selection
├── background.js      # Background script for blob-based image downloading
├── icon.png           # Extension icon (48x48)
└── README.md          # This file
```

## Permissions

- **activeTab**: Access to the current tab to detect images
- **downloads**: Permission to download files to your computer
- **tabs**: Required for tab communication with selection mode

## Development

To modify the extension:

1. Edit the source files in the `mass-save-images-addon` directory
2. Reload the extension in `about:debugging`
3. Test on various websites

## Browser Compatibility

This extension is designed for Firefox and uses the WebExtensions API. It may work in other browsers that support WebExtensions with minor modifications.

## License

MIT License - Feel free to modify and distribute.

## Troubleshooting

**No images found:**
- Some images may be loaded dynamically after page load
- Try scrolling down the page to lazy-load images
- Some sites may block access via CORS

**Downloads failing:**
- Check if the downloads permission is granted
- Some image URLs may be expired or protected
- Check the browser console for error messages
- For cross-origin images, the extension uses blob fetching which may still fail on some sites

**Extension not working:**
- Make sure you're using Firefox 57+ (Quantum)
- Try reloading the extension in about:debugging
- Check for conflicts with other extensions

**Animated WebP not saving correctly:**
- The extension now uses blob fetching to preserve animation
- If issues persist, check the browser console for CORS errors
- Some sites may block blob fetching of their images

## Changelog

### Version 1.1
- Added drag selection mode to select specific images
- Improved WebP and animated image support using blob fetching
- Added MIME type detection for correct file extensions
- Added background script for better download handling
- Updated UI with selection mode toggle and status indicators
- Fixed filename extension detection

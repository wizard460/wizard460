# Bulk Image Downloader - Chrome Extension

A powerful Chrome extension to download all images from any webpage with one click. Perfect for downloading product images from e-commerce sites like AliExpress, Shopify stores, and more!

## Features

- Scan any webpage for images
- Visual thumbnail grid with checkboxes
- Select/deselect all images at once
- Filters out small icons and SVGs automatically
- Downloads high-resolution versions when available
- Organizes downloads in dated folders
- Works on AliExpress, Shopify, Amazon, and all websites
- Clean, modern UI

## Installation

Since this is a local extension (not from Chrome Web Store), you need to install it manually:

### Step 1: Prepare the Extension

1. Make sure all extension files are in the `shopify-image-downloader` folder
2. (Optional) Add custom icons - see `icons/README.md` for details

### Step 2: Install in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `shopify-image-downloader` folder
5. The extension should now appear in your extensions list!

### Step 3: Pin the Extension (Optional)

1. Click the puzzle piece icon in Chrome toolbar
2. Find "Bulk Image Downloader"
3. Click the pin icon to keep it visible

## How to Use

### Basic Usage

1. Navigate to any webpage with images (e.g., an AliExpress product page)
2. Click the Bulk Image Downloader extension icon
3. Click **"Scan Page"** button
4. Review the images found - they'll appear as thumbnails
5. Select the images you want to download (or use "Select All")
6. Click **"Download Selected"**
7. Images will be saved to your Downloads folder in a dated subfolder

### Tips

- **Select All**: Click to select all images at once
- **Deselect All**: Click to clear all selections
- **Individual Selection**: Click on any thumbnail to toggle selection
- **Image Info**: Each thumbnail shows dimensions (width × height)
- **High-Res Mode**: The extension automatically tries to fetch the highest resolution version available from common CDNs

### Supported Sites

Works on all websites, with special optimizations for:

- AliExpress
- Shopify stores
- Amazon
- Any e-commerce platform

## File Structure

```
shopify-image-downloader/
├── manifest.json           # Extension configuration
├── popup.html             # Main UI
├── styles.css             # Styling
├── scripts/
│   ├── popup.js          # UI logic
│   ├── content.js        # Page scanning
│   └── background.js     # Download handling
├── icons/
│   ├── icon.svg          # Source icon
│   └── README.md         # Icon instructions
└── README.md             # This file
```

## Troubleshooting

### "Error: Please refresh the page and try again"

- Refresh the webpage you want to download images from
- Try clicking the extension icon again

### No Images Found

- Make sure the page has loaded completely
- Some images might be loaded dynamically - scroll down the page first
- The extension filters out very small images (< 100px) to avoid icons

### Downloads Not Working

- Check Chrome's download settings
- Make sure downloads aren't blocked in `chrome://settings/downloads`
- Check if you have enough disk space

### Extension Not Loading

- Make sure Developer mode is enabled in `chrome://extensions/`
- Try removing and re-adding the extension
- Check browser console for errors (F12)

## Privacy & Permissions

This extension requires:

- `activeTab`: To scan the current page for images
- `downloads`: To save images to your computer
- `scripting`: To inject the scanning script

**Your data never leaves your computer.** This extension works entirely locally and doesn't send any data to external servers.

## Development

Want to modify or improve the extension?

1. Make your changes to the files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test your changes

## Legal Note

This tool is for downloading images that you have permission to use. Always respect copyright laws and terms of service. Use responsibly!

Common legal uses:
- Dropshipping from suppliers who allow image usage (like AliExpress)
- Backing up your own content
- Research and analysis
- With explicit permission from content owners

## License

Free to use and modify for personal and commercial purposes.

## Support

Having issues? Check the Troubleshooting section above or modify the code to fit your needs!

---

Built for e-commerce entrepreneurs and dropshippers. Happy downloading!

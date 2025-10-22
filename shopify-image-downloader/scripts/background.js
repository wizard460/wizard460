// Background service worker - handles downloads

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'downloadImages') {
    downloadImages(request.images)
      .then(() => sendResponse({ success: true }))
      .catch(error => {
        console.error('Download error:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep the message channel open for async response
  }
});

async function downloadImages(images) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  const folderName = `images-${timestamp}`;

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const extension = getFileExtension(img.url);
    const filename = sanitizeFilename(img.alt) || `image-${i + 1}`;

    try {
      await chrome.downloads.download({
        url: img.url,
        filename: `${folderName}/${filename}.${extension}`,
        conflictAction: 'uniquify',
        saveAs: false
      });

      // Small delay to prevent overwhelming the browser
      await sleep(100);
    } catch (error) {
      console.error(`Failed to download ${img.url}:`, error);
      // Continue with other downloads even if one fails
    }
  }
}

function getFileExtension(url) {
  // Remove query parameters
  const cleanUrl = url.split('?')[0];

  // Extract extension
  const match = cleanUrl.match(/\.([a-z0-9]+)$/i);

  if (match) {
    const ext = match[1].toLowerCase();
    // Return common image extensions
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext)) {
      return ext;
    }
  }

  // Default to jpg if unknown
  return 'jpg';
}

function sanitizeFilename(filename) {
  if (!filename) return '';

  // Remove or replace invalid filename characters
  return filename
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '') // Remove invalid chars
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/^\.+/, '') // Remove leading dots
    .substring(0, 100) // Limit length
    .trim();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

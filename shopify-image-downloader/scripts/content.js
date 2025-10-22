// Content script - runs on the webpage to find images

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanImages') {
    const images = scanPageForImages();
    sendResponse({ images });
  }
  return true;
});

function scanPageForImages() {
  const imageData = [];
  const seenUrls = new Set();

  // Find all img tags
  const imgElements = document.querySelectorAll('img');

  imgElements.forEach((img, index) => {
    let imageUrl = img.src || img.dataset.src || img.dataset.lazySrc;

    // Skip if no URL or already seen
    if (!imageUrl || seenUrls.has(imageUrl)) return;

    // Skip data URLs, SVGs, and very small images (likely icons)
    if (imageUrl.startsWith('data:') ||
        imageUrl.endsWith('.svg') ||
        img.naturalWidth < 100 ||
        img.naturalHeight < 100) {
      return;
    }

    // Clean up the URL
    imageUrl = imageUrl.split('?')[0]; // Remove query params

    // Get high-res version for common CDNs
    imageUrl = getHighResUrl(imageUrl);

    seenUrls.add(imageUrl);

    imageData.push({
      url: imageUrl,
      width: img.naturalWidth,
      height: img.naturalHeight,
      alt: img.alt || `image-${index + 1}`,
      index: imageData.length
    });
  });

  // Also check for background images
  const elementsWithBg = document.querySelectorAll('*');
  elementsWithBg.forEach((element) => {
    const style = window.getComputedStyle(element);
    const bgImage = style.backgroundImage;

    if (bgImage && bgImage !== 'none') {
      const urlMatch = bgImage.match(/url\(['"]?(.*?)['"]?\)/);
      if (urlMatch && urlMatch[1]) {
        let imageUrl = urlMatch[1];

        // Skip if already seen
        if (seenUrls.has(imageUrl)) return;

        // Skip data URLs and SVGs
        if (imageUrl.startsWith('data:') || imageUrl.endsWith('.svg')) return;

        // Clean up the URL
        imageUrl = imageUrl.split('?')[0];
        imageUrl = getHighResUrl(imageUrl);

        seenUrls.add(imageUrl);

        imageData.push({
          url: imageUrl,
          width: element.offsetWidth,
          height: element.offsetHeight,
          alt: `bg-image-${imageData.length + 1}`,
          index: imageData.length,
          isBackground: true
        });
      }
    }
  });

  // Sort by size (larger images first)
  imageData.sort((a, b) => (b.width * b.height) - (a.width * a.height));

  return imageData;
}

function getHighResUrl(url) {
  // Shopify CDN - remove size parameters to get original
  if (url.includes('cdn.shopify.com')) {
    url = url.replace(/_\d+x\d+(@\d+x)?\.(jpg|jpeg|png|webp)/i, '.$2');
    url = url.replace(/_small|_medium|_large|_grande|_master/i, '');
  }

  // AliExpress - get higher resolution
  if (url.includes('alicdn.com') || url.includes('ae01.alicdn.com')) {
    // Remove size suffixes like _50x50.jpg, _220x220.jpg etc
    url = url.replace(/_\d+x\d+\.(jpg|jpeg|png|webp)/i, '.$1');
    // Try to get original size
    url = url.replace(/\.summ/, '');
  }

  // Amazon - get larger version
  if (url.includes('images-na.ssl-images-amazon.com') || url.includes('m.media-amazon.com')) {
    url = url.replace(/\._.*?_\./, '.');
  }

  return url;
}

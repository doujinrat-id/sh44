// Background script to handle image downloading with proper blob handling for WebP and animated images

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'downloadImages') {
    downloadImagesWithBlob(message.images, message.options)
      .then(results => sendResponse(results))
      .catch(error => {
        console.error('Download error:', error);
        sendResponse({ error: error.message });
      });
    return true; // Required for async response
  }
});

async function downloadImagesWithBlob(images, options) {
  let downloaded = 0;
  let failed = 0;
  const seenUrls = new Set();
  const results = [];

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    
    // Filter by size if option is enabled
    if (options.filterBySize && img.size < 10240) {
      continue;
    }

    // Skip duplicates if option is enabled
    if (options.skipDuplicates && seenUrls.has(img.url)) {
      continue;
    }
    seenUrls.add(img.url);

    try {
      // Fetch the image as a blob to preserve format (including animated WebP)
      const response = await fetch(img.url, {
        method: 'GET',
        credentials: 'omit',
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      // Get proper extension from content type or URL
      const contentType = blob.type;
      const ext = getFileExtensionFromMimeType(contentType) || getImageExtension(img.url);
      const filename = `${options.filenamePrefix}${i + 1}${ext}`;
      
      // Download using the blob URL
      await browser.downloads.download({
        url: blobUrl,
        filename: filename,
        saveAs: false
      });
      
      // Clean up blob URL after a delay
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      
      downloaded++;
      results.push({ success: true, url: img.url, filename });
    } catch (error) {
      console.error(`Failed to download ${img.url}:`, error);
      
      // Fallback: try direct download
      try {
        const ext = getImageExtension(img.url);
        const filename = `${options.filenamePrefix}${i + 1}${ext}`;
        
        await browser.downloads.download({
          url: img.url,
          filename: filename,
          saveAs: false
        });
        
        downloaded++;
        results.push({ success: true, url: img.url, filename, fallback: true });
      } catch (fallbackError) {
        failed++;
        results.push({ success: false, url: img.url, error: fallbackError.message });
      }
    }
  }

  return { downloaded, failed, total: images.length, details: results };
}

function getFileExtensionFromMimeType(mimeType) {
  if (!mimeType) return null;
  
  const mimeMap = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
    'image/bmp': '.bmp',
    'image/x-icon': '.ico',
    'image/vnd.microsoft.icon': '.ico'
  };
  
  return mimeMap[mimeType.toLowerCase()] || null;
}

function getImageExtension(url) {
  try {
    const pathname = new URL(url).pathname;
    const ext = pathname.split('.').pop().toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) {
      return '.' + ext;
    }
  } catch (e) {
    // Invalid URL, return default
  }
  
  // Default to .jpg if extension is not recognized
  return '.jpg';
}

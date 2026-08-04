browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getImages') {
    const images = [];
    const seenUrls = new Set();
    
    // Get all img elements
    const imgElements = document.querySelectorAll('img');
    
    imgElements.forEach(img => {
      const src = img.currentSrc || img.src;
      
      if (!src || seenUrls.has(src)) {
        return;
      }
      
      seenUrls.add(src);
      
      // Try to get image size using naturalWidth/naturalHeight as a proxy
      // For more accurate size, we'd need to fetch the image which is expensive
      const size = estimateImageSize(img);
      
      images.push({
        url: src,
        alt: img.alt || '',
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        size: size
      });
    });

    // Also check for background images in style attributes
    const elementsWithBackground = document.querySelectorAll('[style*="background"]');
    
    elementsWithBackground.forEach(el => {
      const style = el.getAttribute('style');
      const urlMatch = style.match(/url\(['"]?(.*?)['"]?\)/i);
      
      if (urlMatch && urlMatch[1]) {
        let url = urlMatch[1];
        
        // Skip data URLs and already seen URLs
        if (url.startsWith('data:') || seenUrls.has(url)) {
          return;
        }
        
        // Handle relative URLs
        if (url.startsWith('/')) {
          url = window.location.origin + url;
        } else if (!url.startsWith('http')) {
          url = new URL(url, window.location.href).href;
        }
        
        seenUrls.add(url);
        
        images.push({
          url: url,
          alt: 'background-image',
          width: 0,
          height: 0,
          size: 0
        });
      }
    });

    sendResponse({ images });
  }
  
  return true; // Required for async sendResponse
});

// Estimate image size based on dimensions
// This is a rough estimate: assume ~3 bytes per pixel for compressed images
function estimateImageSize(img) {
  if (img.naturalWidth && img.naturalHeight) {
    return img.naturalWidth * img.naturalHeight * 3;
  }
  return 0;
}

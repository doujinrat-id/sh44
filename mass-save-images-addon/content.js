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
  
  if (message.action === 'enableSelectionMode') {
    enableSelectionMode();
    sendResponse({ success: true });
  }
  
  if (message.action === 'getSelectedImages') {
    sendResponse({ images: window.__selectedImages || [] });
  }
  
  if (message.action === 'disableSelectionMode') {
    disableSelectionMode();
    sendResponse({ success: true });
  }
  
  return true; // Required for async sendResponse
});

// Selection mode variables
let selectionModeActive = false;
let isSelecting = false;
let startX, startY;
let selectionBox;
let selectedImageElements = new Set();

function enableSelectionMode() {
  if (selectionModeActive) return;
  selectionModeActive = true;
  window.__selectedImages = [];
  
  // Create selection box
  selectionBox = document.createElement('div');
  selectionBox.id = 'mass-save-selection-box';
  selectionBox.style.cssText = `
    position: fixed;
    border: 2px dashed #2196F3;
    background: rgba(33, 150, 243, 0.2);
    pointer-events: none;
    z-index: 999999;
    display: none;
  `;
  document.body.appendChild(selectionBox);
  
  // Add visual indicator to all images
  document.querySelectorAll('img, [style*="background"]').forEach(el => {
    el.style.cursor = 'crosshair';
    el.dataset.selectable = 'true';
  });
  
  // Add event listeners
  document.addEventListener('mousedown', handleMouseDown);
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);
  
  console.log('Selection mode enabled - drag to select images');
}

function disableSelectionMode() {
  selectionModeActive = false;
  
  // Remove selection box
  if (selectionBox && selectionBox.parentNode) {
    selectionBox.remove();
  }
  
  // Remove visual indicators
  document.querySelectorAll('[data-selectable]').forEach(el => {
    delete el.dataset.selectable;
    el.style.cursor = '';
  });
  
  // Remove event listeners
  document.removeEventListener('mousedown', handleMouseDown);
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mouseup', handleMouseUp);
  
  console.log('Selection mode disabled');
}

function handleMouseDown(e) {
  if (e.button !== 0) return; // Only left click
  
  isSelecting = true;
  startX = e.clientX;
  startY = e.clientY;
  
  selectionBox.style.left = startX + 'px';
  selectionBox.style.top = startY + 'px';
  selectionBox.style.width = '0';
  selectionBox.style.height = '0';
  selectionBox.style.display = 'block';
}

function handleMouseMove(e) {
  if (!isSelecting) return;
  
  const currentX = e.clientX;
  const currentY = e.clientY;
  
  const left = Math.min(startX, currentX);
  const top = Math.min(startY, currentY);
  const width = Math.abs(currentX - startX);
  const height = Math.abs(currentY - startY);
  
  selectionBox.style.left = left + 'px';
  selectionBox.style.top = top + 'px';
  selectionBox.style.width = width + 'px';
  selectionBox.style.height = height + 'px';
  
  // Highlight images in selection area
  highlightSelectedImages(left, top, width, height);
}

function handleMouseUp(e) {
  if (!isSelecting) return;
  isSelecting = false;
  
  selectionBox.style.display = 'none';
  
  // Store selected images
  window.__selectedImages = Array.from(selectedImageElements).map(img => {
    const src = img.currentSrc || img.src || getBackgroundUrl(img);
    return {
      url: src,
      alt: img.alt || '',
      width: img.naturalWidth || img.width || 0,
      height: img.naturalHeight || img.height || 0,
      size: estimateImageSize(img)
    };
  }).filter(img => img.url && !img.url.startsWith('data:'));
  
  console.log(`Selected ${window.__selectedImages.length} images`);
}

function highlightSelectedImages(left, top, width, height) {
  selectedImageElements.clear();
  
  const right = left + width;
  const bottom = top + height;
  
  document.querySelectorAll('img').forEach(img => {
    const rect = img.getBoundingClientRect();
    const imgCenterX = rect.left + rect.width / 2;
    const imgCenterY = rect.top + rect.height / 2;
    
    if (imgCenterX >= left && imgCenterX <= right && 
        imgCenterY >= top && imgCenterY <= bottom) {
      selectedImageElements.add(img);
      img.style.outline = '3px solid #2196F3';
      img.style.outlineOffset = '2px';
    } else {
      img.style.outline = '';
      img.style.outlineOffset = '';
    }
  });
  
  // Also check background images
  document.querySelectorAll('[style*="background"]').forEach(el => {
    const rect = el.getBoundingClientRect();
    const imgCenterX = rect.left + rect.width / 2;
    const imgCenterY = rect.top + rect.height / 2;
    
    if (imgCenterX >= left && imgCenterX <= right && 
        imgCenterY >= top && imgCenterY <= bottom) {
      selectedImageElements.add(el);
      el.style.outline = '3px solid #2196F3';
      el.style.outlineOffset = '2px';
    } else {
      el.style.outline = '';
      el.style.outlineOffset = '';
    }
  });
}

function getBackgroundUrl(el) {
  const style = el.getAttribute('style');
  if (!style) return null;
  const urlMatch = style.match(/url\(['"]?(.*?)['"]?\)/i);
  if (urlMatch && urlMatch[1]) {
    let url = urlMatch[1];
    if (url.startsWith('/')) {
      url = window.location.origin + url;
    } else if (!url.startsWith('http')) {
      url = new URL(url, window.location.href).href;
    }
    return url;
  }
  return null;
}

// Estimate image size based on dimensions
// This is a rough estimate: assume ~3 bytes per pixel for compressed images
function estimateImageSize(img) {
  if (img.naturalWidth && img.naturalHeight) {
    return img.naturalWidth * img.naturalHeight * 3;
  }
  return 0;
}

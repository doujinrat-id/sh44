document.addEventListener('DOMContentLoaded', () => {
  const imageCountEl = document.getElementById('imageCount');
  const saveAllBtn = document.getElementById('saveAll');
  const saveSelectedBtn = document.getElementById('saveSelected');
  const filterBySizeEl = document.getElementById('filterBySize');
  const skipDuplicatesEl = document.getElementById('skipDuplicates');
  const filenamePrefixEl = document.getElementById('filenamePrefix');
  const statusEl = document.getElementById('status');

  let allImages = [];

  // Get images from the current tab
  browser.tabs.query({ active: true, currentWindow: true })
    .then(tabs => {
      return browser.tabs.sendMessage(tabs[0].id, { action: 'getImages' });
    })
    .then(response => {
      if (response && response.images) {
        allImages = response.images;
        imageCountEl.textContent = allImages.length;
        
        if (allImages.length === 0) {
          showStatus('No images found on this page', 'info');
        }
      }
    })
    .catch(error => {
      console.error('Error getting images:', error);
      showStatus('Error: Could not retrieve images from page', 'error');
    });

  saveAllBtn.addEventListener('click', () => {
    if (allImages.length === 0) {
      showStatus('No images to save', 'error');
      return;
    }

    const options = {
      filterBySize: filterBySizeEl.checked,
      skipDuplicates: skipDuplicatesEl.checked,
      filenamePrefix: filenamePrefixEl.value || 'image_'
    };

    downloadImages(allImages, options);
  });

  saveSelectedBtn.addEventListener('click', () => {
    // For now, this works the same as saveAll
    // In a future version, you could add UI to select specific images
    if (allImages.length === 0) {
      showStatus('No images to save', 'error');
      return;
    }

    const options = {
      filterBySize: filterBySizeEl.checked,
      skipDuplicates: skipDuplicatesEl.checked,
      filenamePrefix: filenamePrefixEl.value || 'image_'
    };

    downloadImages(allImages, options);
  });

  function downloadImages(images, options) {
    let downloaded = 0;
    let failed = 0;
    const seenUrls = new Set();

    showStatus(`Starting download of ${images.length} images...`, 'info');

    images.forEach((img, index) => {
      // Filter by size if option is enabled
      if (options.filterBySize && img.size < 10240) { // 10KB
        return;
      }

      // Skip duplicates if option is enabled
      if (options.skipDuplicates && seenUrls.has(img.url)) {
        return;
      }
      seenUrls.add(img.url);

      // Generate filename
      const ext = getImageExtension(img.url);
      const filename = `${options.filenamePrefix}${index + 1}${ext}`;

      // Download the image
      browser.downloads.download({
        url: img.url,
        filename: filename,
        saveAs: false
      })
      .then(() => {
        downloaded++;
        updateStatus(downloaded, failed, images.length);
      })
      .catch(error => {
        console.error('Download failed:', error);
        failed++;
        updateStatus(downloaded, failed, images.length);
      });
    });
  }

  function updateStatus(downloaded, failed, total) {
    const message = `Downloaded: ${downloaded}, Failed: ${failed}, Total: ${total}`;
    if (downloaded + failed >= total || total === 0) {
      showStatus(`Complete! ${message}`, 'success');
    } else {
      showStatus(message, 'info');
    }
  }

  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = `status ${type}`;
  }

  function getImageExtension(url) {
    const pathname = new URL(url).pathname;
    const ext = pathname.split('.').pop().toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) {
      return '.' + ext;
    }
    
    // Default to .jpg if extension is not recognized
    return '.jpg';
  }
});

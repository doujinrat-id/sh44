document.addEventListener('DOMContentLoaded', () => {
  const imageCountEl = document.getElementById('imageCount');
  const selectedInfoEl = document.getElementById('selectedInfo');
  const selectedCountEl = document.getElementById('selectedCount');
  const saveAllBtn = document.getElementById('saveAll');
  const saveSelectedBtn = document.getElementById('saveSelected');
  const toggleSelectionBtn = document.getElementById('toggleSelection');
  const selectionInfoEl = document.getElementById('selectionInfo');
  const filterBySizeEl = document.getElementById('filterBySize');
  const skipDuplicatesEl = document.getElementById('skipDuplicates');
  const filenamePrefixEl = document.getElementById('filenamePrefix');
  const statusEl = document.getElementById('status');
  
  let allImages = [];
  let selectionModeActive = false;
  let currentTabId = null;

  // Get current tab ID
  browser.tabs.query({ active: true, currentWindow: true })
    .then(tabs => {
      currentTabId = tabs[0].id;
      return browser.tabs.sendMessage(currentTabId, { action: 'getImages' });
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

  // Toggle selection mode
  toggleSelectionBtn.addEventListener('click', () => {
    if (!currentTabId) {
      showStatus('Error: Could not access current tab', 'error');
      return;
    }
    
    selectionModeActive = !selectionModeActive;
    
    if (selectionModeActive) {
      toggleSelectionBtn.textContent = '🖱️ Drag Select Mode: ON';
      toggleSelectionBtn.classList.add('active');
      selectionInfoEl.classList.add('visible');
      
      browser.tabs.sendMessage(currentTabId, { action: 'enableSelectionMode' })
        .then(() => {
          showStatus('Drag selection enabled. Draw a box around images to select them.', 'info');
        })
        .catch(error => {
          console.error('Error enabling selection mode:', error);
          showStatus('Error enabling selection mode', 'error');
          selectionModeActive = false;
          toggleSelectionBtn.textContent = '🖱️ Drag Select Mode: OFF';
          toggleSelectionBtn.classList.remove('active');
          selectionInfoEl.classList.remove('visible');
        });
    } else {
      toggleSelectionBtn.textContent = '🖱️ Drag Select Mode: OFF';
      toggleSelectionBtn.classList.remove('active');
      selectionInfoEl.classList.remove('visible');
      selectedInfoEl.style.display = 'none';
      
      browser.tabs.sendMessage(currentTabId, { action: 'disableSelectionMode' })
        .catch(error => console.error('Error disabling selection mode:', error));
    }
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

    downloadImagesViaBackground(allImages, options);
  });

  saveSelectedBtn.addEventListener('click', () => {
    if (!currentTabId) {
      showStatus('Error: Could not access current tab', 'error');
      return;
    }
    
    // Get selected images from content script
    browser.tabs.sendMessage(currentTabId, { action: 'getSelectedImages' })
      .then(response => {
        const selectedImages = response.images || [];
        
        if (selectedImages.length === 0) {
          showStatus('No images selected. Use drag select mode first.', 'error');
          return;
        }

        const options = {
          filterBySize: filterBySizeEl.checked,
          skipDuplicates: skipDuplicatesEl.checked,
          filenamePrefix: filenamePrefixEl.value || 'image_'
        };

        downloadImagesViaBackground(selectedImages, options);
      })
      .catch(error => {
        console.error('Error getting selected images:', error);
        showStatus('Error: Could not get selected images', 'error');
      });
  });

  function downloadImagesViaBackground(images, options) {
    showStatus(`Starting download of ${images.length} images...`, 'info');

    browser.runtime.sendMessage({
      action: 'downloadImages',
      images: images,
      options: options
    })
    .then(results => {
      if (results.error) {
        showStatus(`Error: ${results.error}`, 'error');
        return;
      }
      
      const { downloaded, failed, total } = results;
      showStatus(`Complete! Downloaded: ${downloaded}, Failed: ${failed}, Total: ${total}`, 'success');
    })
    .catch(error => {
      console.error('Download error:', error);
      showStatus('Error during download: ' + error.message, 'error');
    });
  }

  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = `status ${type}`;
  }
});

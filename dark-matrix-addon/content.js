// Content script to apply themes
let currentMode = 'none';

// Load saved mode from storage
if (typeof browser !== 'undefined') {
  browser.storage.local.get(['theme']).then((result) => {
    if (result.theme) {
      currentMode = result.theme;
      applyTheme(currentMode);
    }
  });
  
  // Listen for theme changes from popup
  browser.runtime.onMessage.addListener((message) => {
    if (message.action === 'changeTheme') {
      currentMode = message.theme;
      applyTheme(currentMode);
      browser.storage.local.set({ theme: currentMode });
    }
  });
} else if (typeof chrome !== 'undefined') {
  chrome.storage.local.get(['theme'], (result) => {
    if (result.theme) {
      currentMode = result.theme;
      applyTheme(currentMode);
    }
  });
  
  chrome.runtime.onMessage.addListener((message) => {
    if (message.action === 'changeTheme') {
      currentMode = message.theme;
      applyTheme(currentMode);
      chrome.storage.local.set({ theme: currentMode });
    }
  });
}

function applyTheme(mode) {
  // Remove all theme classes
  document.body.classList.remove('dark-mode', 'matrix-mode');
  
  // Apply the selected theme
  if (mode === 'dark') {
    document.body.classList.add('dark-mode');
  } else if (mode === 'matrix') {
    document.body.classList.add('matrix-mode');
  }
}

// Apply theme when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(currentMode);
  });
} else {
  applyTheme(currentMode);
}

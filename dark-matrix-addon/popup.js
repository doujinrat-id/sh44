// Popup script to handle theme selection
document.addEventListener('DOMContentLoaded', () => {
  const darkBtn = document.getElementById('darkBtn');
  const matrixBtn = document.getElementById('matrixBtn');
  const offBtn = document.getElementById('offBtn');
  const statusDiv = document.getElementById('status');
  
  // Helper function for browser/chrome API
  const getStorage = (key) => {
    return new Promise((resolve) => {
      if (typeof browser !== 'undefined') {
        browser.storage.local.get([key]).then((result) => resolve(result));
      } else if (typeof chrome !== 'undefined') {
        chrome.storage.local.get([key], (result) => resolve(result));
      }
    });
  };
  
  const setStorage = (data) => {
    return new Promise((resolve) => {
      if (typeof browser !== 'undefined') {
        browser.storage.local.set(data).then(resolve);
      } else if (typeof chrome !== 'undefined') {
        chrome.storage.local.set(data, resolve);
      }
    });
  };
  
  const sendMessage = (message) => {
    return new Promise((resolve) => {
      if (typeof browser !== 'undefined') {
        browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
          browser.tabs.sendMessage(tabs[0].id, message).then(resolve);
        });
      } else if (typeof chrome !== 'undefined') {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          chrome.tabs.sendMessage(tabs[0].id, message, resolve);
        });
      }
    });
  };
  
  // Load current theme
  getStorage('theme').then((result) => {
    if (result.theme) {
      updateStatus(result.theme);
    }
  });
  
  darkBtn.addEventListener('click', () => {
    setTheme('dark');
  });
  
  matrixBtn.addEventListener('click', () => {
    setTheme('matrix');
  });
  
  offBtn.addEventListener('click', () => {
    setTheme('none');
  });
  
  async function setTheme(theme) {
    await setStorage({ theme: theme });
    await sendMessage({ action: 'changeTheme', theme: theme });
    updateStatus(theme);
  }
  
  function updateStatus(theme) {
    let statusText = 'None';
    if (theme === 'dark') {
      statusText = 'Dark Mode';
    } else if (theme === 'matrix') {
      statusText = 'Matrix Mode';
    }
    statusDiv.textContent = `Current: ${statusText}`;
  }
});

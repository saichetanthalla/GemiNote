(() => {
  'use strict';

  // State
  let currentFab = null;
  let currentPopup = null;

  // Listen for selection
  document.addEventListener('mouseup', onMouseUp);

  // Hide UI when clicking outside
  document.addEventListener('mousedown', (e) => {
    // If clicking outside the FAB and the Popup, close them
    if (currentFab && !currentFab.contains(e.target) && (!currentPopup || !currentPopup.contains(e.target))) {
      removeFab();
    }
    if (currentPopup && !currentPopup.contains(e.target) && (!currentFab || !currentFab.contains(e.target))) {
      removePopup();
    }
  });

  // Hide on scroll
  document.addEventListener('scroll', () => {
    removeFab();
    // Don't remove popup strictly on scroll, let them read it
  }, { passive: true });

  function onMouseUp(e) {
    if (e.target.closest('.gemini-highlight-ui')) return;

    setTimeout(() => {
      const selection = window.getSelection();
      const selectedText = selection ? selection.toString().trim() : '';

      if (!selectedText || selectedText.length < 2) {
        return;
      }

      showFab(e.clientX, e.clientY, selectedText);
    }, 10);
  }

  function showFab(x, y, text) {
    removeFab();

    const fab = document.createElement('button');
    fab.className = 'gemini-highlight-ui gemini-fab';
    fab.innerHTML = '✨ Ask Gemini';
    fab.title = 'Search meaning with Gemini';
    
    // Prevent selection from clearing when clicking FAB
    fab.addEventListener('mousedown', (e) => e.preventDefault());
    
    fab.addEventListener('click', () => {
      removeFab();
      showPopup(x, y, text);
    });

    document.body.appendChild(fab);
    currentFab = fab;

    // Position it
    // Try to get range bounding rect for better positioning
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      let left = rect.right + 5;
      let top = rect.bottom + window.scrollY;

      if (left + 120 > window.innerWidth) {
        left = window.innerWidth - 130;
      }

      fab.style.left = left + 'px';
      fab.style.top = top + 'px';
    } else {
      fab.style.left = x + 'px';
      fab.style.top = (y + window.scrollY + 15) + 'px';
    }
  }

  function removeFab() {
    if (currentFab) {
      currentFab.remove();
      currentFab = null;
    }
  }

  function showPopup(x, y, text) {
    removePopup();

    const popup = document.createElement('div');
    popup.className = 'gemini-highlight-ui gemini-popup';
    
    // Header
    const header = document.createElement('div');
    header.className = 'gemini-popup-header';
    header.innerHTML = '✨ <span style="font-weight: 600;">GemiNote</span>';
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'gemini-close-btn';
    closeBtn.innerHTML = '✕';
    closeBtn.addEventListener('click', removePopup);
    header.appendChild(closeBtn);
    
    popup.appendChild(header);

    // Content area
    const content = document.createElement('div');
    content.className = 'gemini-popup-content';
    
    const loadingState = document.createElement('div');
    loadingState.className = 'gemini-loading';
    loadingState.innerHTML = '<span class="gemini-spinner"></span> Generating meaning...';
    content.appendChild(loadingState);

    popup.appendChild(content);
    document.body.appendChild(popup);
    currentPopup = popup;

    // Position it
    const selection = window.getSelection();
    let left = x, top = y + window.scrollY;
    
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      left = rect.left;
      top = rect.bottom + window.scrollY + 10;
    }

    const popupRect = popup.getBoundingClientRect();
    if (left + popupRect.width > window.innerWidth) {
      left = window.innerWidth - popupRect.width - 20;
    }
    
    popup.style.left = Math.max(10, left) + 'px';
    popup.style.top = top + 'px';

    // Prevent keydowns from propagating
    popup.addEventListener('keydown', (e) => e.stopPropagation());

    // Fetch response via background
    chrome.runtime.sendMessage({ action: 'askGemini', text: text }, (response) => {
      content.innerHTML = ''; // clear loading state
      
      if (chrome.runtime.lastError || !response) {
        content.innerHTML = `<div style="color: #ef4444;">Extension error: Make sure the extension is enabled and reload the page.</div>`;
        return;
      }

      if (response.success) {
        const resultHTML = parseSimpleMarkdown(response.text);
        content.innerHTML = `<div class="gemini-result">${resultHTML}</div>`;
      } else {
        const errMsg = response.error === 'Please set your Gemini API key in the extension options.' 
                       ? `${response.error} <button id="gemini-open-opts" style="color:#8b5cf6; background:transparent; border:none; cursor:pointer; text-decoration:underline;">Open Settings</button>`
                       : `Error: ${response.error}`;
        content.innerHTML = `<div style="color: #ef4444;">${errMsg}</div>`;
        
        // Open options listener
        const openOptsBtn = document.getElementById('gemini-open-opts');
        if (openOptsBtn) {
          openOptsBtn.addEventListener('click', () => {
             chrome.runtime.sendMessage({ action: 'openOptions' });
          });
        }
      }
    });
  }

  function removePopup() {
    if (currentPopup) {
      currentPopup.remove();
      currentPopup = null;
    }
  }

  // Very basic markdown parser for bold, italic, lists, and breaks
  function parseSimpleMarkdown(text) {
    let html = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br/>');
    html = html.replace(/- \*\*(.*?)\*\*/g, '<li><strong>$1</strong></li>');
    html = `<p>${html}</p>`;
    return html;
  }
})();

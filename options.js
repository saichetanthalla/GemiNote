document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('saveBtn').addEventListener('click', saveOptions);

const DEFAULT_PROMPT = "Provide a concise summary of the following text. Keep it between 20 and 35 words:\n\n";

function saveOptions() {
  const apiKey = document.getElementById('apiKey').value.trim();
  const promptTemplate = document.getElementById('promptTemplate').value;
  const statusEl = document.getElementById('status');

  if (!apiKey) {
    showStatus('API Key is required!', 'error');
    return;
  }

  chrome.storage.sync.set({
    geminiApiKey: apiKey,
    promptTemplate: promptTemplate || DEFAULT_PROMPT
  }, () => {
    showStatus('Settings saved successfully!', 'success');
  });
}

function restoreOptions() {
  chrome.storage.sync.get({
    geminiApiKey: '',
    promptTemplate: DEFAULT_PROMPT
  }, (items) => {
    document.getElementById('apiKey').value = items.geminiApiKey;
    document.getElementById('promptTemplate').value = items.promptTemplate;
  });
}

function showStatus(message, type) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = 'status-msg ' + type;
  
  setTimeout(() => {
    statusEl.className = 'status-msg';
  }, 3000);
}

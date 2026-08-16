// Googlify service worker: relays toolbar-icon clicks and the Alt+G command
// to the content script as a toggle message.

function sendToggle(tabId) {
  if (!tabId) return;
  chrome.tabs.sendMessage(tabId, { type: 'googlify-toggle' }).catch(() => {
    // No content script on this tab (not a LeetCode page) — ignore.
  });
}

chrome.action.onClicked.addListener((tab) => sendToggle(tab && tab.id));

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'toggle-googlify') sendToggle(tab && tab.id);
});

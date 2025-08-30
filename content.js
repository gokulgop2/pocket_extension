function findPriceAndInjectButton() {
  const priceElement = document.querySelector('.a-price .a-offscreen');
  
  if (priceElement && !document.querySelector('.pocket-save-button')) {
    const priceText = priceElement.textContent;
    const priceContainer = priceElement.closest('.a-price');

    if (priceContainer) {
      const button = document.createElement('button');
      button.className = 'pocket-save-button';
      button.innerHTML = `<span>💰</span> Save ${priceText} Instead`;

      button.addEventListener('click', () => {
        const amount = parseFloat(priceText.replace(/[^0-9.-]+/g,""));
        
        button.disabled = true;
        button.textContent = 'Saving...';

        // UPDATED: The 'chrome.runtime.sendMessage' call was on the same line as the comment.
        // I have moved it to its own line to make it active code again.
        chrome.runtime.sendMessage({ action: "invest", amount: amount }, (response) => {
          if (response && response.success) {
            button.textContent = 'Saved!';
          } else {
            button.innerHTML = `<span>⚠️</span> Error`;
            console.error("Failed to save:", response?.message || "No response from background script.");
          }
        });
      });

      priceContainer.parentNode.insertBefore(button, priceContainer.nextSibling);
    }
  }
}

setInterval(findPriceAndInjectButton, 1000);
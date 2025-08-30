// Function to get the user's auth token from Google
function getAuthToken() {
  return Promise.resolve('session-auth'); // We'll use cookies instead of token
}

// Add listener for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed');
  getAuthToken()
    .then(token => console.log('Initial auth check successful'))
    .catch(err => console.error('Initial auth check failed:', err));
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "invest") {
    // First, get the user's authentication token
    getAuthToken().then(token => {
      const apiUrl = 'http://localhost:3000/api/invest';

      // Log the request details
      console.log('Making investment request:', {
        amount: request.amount,
        description: sender.tab?.url,
        token: token ? 'present' : 'missing'
      });

      return fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include', // This is important for sending cookies
        body: JSON.stringify({
          amount: request.amount,
          description: sender.tab?.url || 'Unknown source'
        }),
      })
      .then(response => {
        if (!response.ok) {
          return response.json().then(data => {
            throw new Error(data.error || `HTTP error! status: ${response.status}`);
          });
        }
        return response.json();
      })
      .then(data => {
        console.log("Investment successful:", data);
        sendResponse({ 
          success: true, 
          message: data.message || 'Investment successful!' 
        });
      })
      .catch(error => {
        const errorMessage = error.message || 'Failed to process investment';
        console.error("Investment failed:", {
          message: errorMessage,
          error: error,
          stack: error.stack
        });
        sendResponse({ 
          success: false, 
          message: errorMessage,
          details: error.message || 'Unknown error'
        });
      });

    }).catch(error => {
      const errorMessage = error.message || 'Authentication failed';
      console.error("Could not get auth token:", {
        message: errorMessage,
        error: error,
        stack: error.stack
      });
      sendResponse({ 
        success: false, 
        message: errorMessage,
        details: error.message || 'Unknown error'
      });
    });
  }
  
  return true; // Keep message channel open for async response
});
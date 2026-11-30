import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.js';
import './index.css';

try {
  if (localStorage.getItem('fpv_theme') === 'dark') {
    document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = 'dark';
  }
} catch {
  // Theme preference is optional when browser storage is unavailable.
}

if ('serviceWorker' in navigator) {
  const registerServiceWorker = () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      // The app remains usable in browsers that block service workers.
    });
  };
  if (document.readyState === 'complete') registerServiceWorker();
  else window.addEventListener('load', registerServiceWorker, { once: true });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

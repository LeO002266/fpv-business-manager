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

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

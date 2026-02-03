import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// CSS injected via index.html Tailwind CDN for simplicity in this format
// If you were using a bundler, you would import './styles/global.css' here

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
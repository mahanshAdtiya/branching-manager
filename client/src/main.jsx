import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/shadcn.css';
import './styles/react-flow.css'
import { ToastProvider } from './providers/toast-provider';
import { ThemeProvider } from './providers/ThemeProvider'; // 👈

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

const root = createRoot(rootElement);

root.render(
  <React.StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <ToastProvider />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);

import { MantineProvider } from '@mantine/core';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import '@mantine/core/styles.css';
import { ModalsProvider } from '@mantine/modals';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider>
      <ModalsProvider>
        <App />
      </ModalsProvider>
    </MantineProvider>
  </StrictMode>,
)

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '@astryxdesign/theme-matcha/fonts.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

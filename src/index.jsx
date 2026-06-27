import React from 'react';
import { createRoot } from 'react-dom/client';

import './assets/css/font.roboto.css';
import './assets/css/font.inter.css';
import './assets/css/grid.css';
import './assets/css/theme.css';
import './assets/css/index.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

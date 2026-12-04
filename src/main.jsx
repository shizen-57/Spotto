import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Global styles load first so page-level stylesheets can refine them.
import './styles/base.css';
import './styles/shell.css';
import './styles/pages.css';
import './map/map.css';
import App from './app/App.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

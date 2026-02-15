import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import StudioApp from './StudioApp.jsx';

const rootElement = document.getElementById('root');
const path = window.location.pathname.toLowerCase();
const isStudioRoute = path.startsWith('/studio') || path.startsWith('/gallery'); // Gallery də studio kimi davransın? Yox, hələlik studio

createRoot(rootElement).render(
  <StrictMode>
    {isStudioRoute ? <StudioApp /> : <App />}
  </StrictMode>,
);

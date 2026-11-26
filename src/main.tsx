import { createRoot } from 'react-dom/client';
import { App } from './App';
import { GRAIN } from './art/symbols';
import './i18n';

const dark = GRAIN.replace(encodeURIComponent('0 0 0 0 1  0 0 0 0 1  0 0 0 0 1'), encodeURIComponent('0 0 0 0 0  0 0 0 0 0  0 0 0 0 0')).replace(encodeURIComponent('0 0 0 .55 0'), encodeURIComponent('0 0 0 .08 0'));
document.documentElement.style.setProperty('--grain', GRAIN);
document.documentElement.style.setProperty('--grain-dark', dark);

createRoot(document.getElementById('root')!).render(<App />);

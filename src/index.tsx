import { render } from '@solidjs/web';
import './styles/app.css';
import { App } from './app/App';

const root = document.getElementById('app');
if (root === null) console.error('#app not found in index.html');
else render(() => <App />, root);

// Offline reading: register only in production builds (the dev server has no stable shell).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

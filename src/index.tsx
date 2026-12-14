import { render } from '@solidjs/web';
import 'katex/dist/katex.min.css';
import './styles/app.css';
import { App } from './app/App';

const root = document.getElementById('app');
if (root === null) console.error('#app not found in index.html');
else render(() => <App />, root);

import { render } from '@solidjs/web';
import { Layout } from './Layout';
import { Router } from './router';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

render(
  () => <Router>{(props) => <Layout>{props.children}</Layout>}</Router>,
  root,
);

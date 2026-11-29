import { render } from '@solidjs/web';
import { Layout } from './Layout';
import { Router } from './router';
import { UserProvider } from './user/UserProvider';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

render(
  () => (
    <UserProvider>
      <Router>{(props) => <Layout>{props.children}</Layout>}</Router>
    </UserProvider>
  ),
  root,
);

import { render } from '@solidjs/web';
import { Layout } from './Layout';
import { Router } from './router';
import { SyncProvider } from './sync/SyncProvider';
import { UserProvider } from './user/UserProvider';
import '@fontsource-variable/inter/wght.css';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

render(
  () => (
    <UserProvider>
      <SyncProvider>
        <Router>{(props) => <Layout>{props.children}</Layout>}</Router>
      </SyncProvider>
    </UserProvider>
  ),
  root,
);

import { createRouter } from '@solidjs/router';
import { Home } from './routes/Home';

export const Router = createRouter({
  routes: [{ path: '/', component: Home }],
});

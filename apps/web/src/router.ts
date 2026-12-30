import { createRouter, defineRoute } from '@solidjs/router';
import { Catalog } from './routes/Catalog';
import { Credits } from './routes/Credits';
import { Home } from './routes/Home';
import { StatMenuPage } from './routes/me/StatMenuPage';
import { UserPage } from './routes/me/UserPage';
import { NotFound } from './routes/NotFound';
import { Privacy } from './routes/Privacy';
import { ToolPage } from './routes/ToolPage';

export const Router = createRouter({
  routes: [
    { path: '/', component: Home },
    { path: '/tools', component: Catalog },
    defineRoute({ path: '/tools/:id', component: ToolPage }),
    { path: '/me', component: UserPage },
    defineRoute({ path: '/me/stats/:menu', component: StatMenuPage }),
    { path: '/privacy', component: Privacy },
    { path: '/credits', component: Credits },
    { path: '*404', component: NotFound },
  ],
});

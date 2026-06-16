import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'room', renderMode: RenderMode.Client },
  { path: 'game/:roomId', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];

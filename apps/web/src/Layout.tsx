import type { ParentProps } from 'solid-js';

export function Layout(props: ParentProps) {
  return (
    <div class="flex min-h-dvh flex-col">
      <header class="sticky top-0 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div class="mx-auto flex h-14 w-full max-w-5xl items-center px-4">
          <a href="/" class="text-lg font-bold tracking-tight">
            AIOM
          </a>
        </div>
      </header>
      <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {props.children}
      </main>
    </div>
  );
}

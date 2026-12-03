import { BEST, formatDelta } from '../format';

/** An income as its distance from the best one, which is `Best`, in green. */
export function Delta(props: { relative: number }) {
  const text = () => formatDelta(props.relative);
  return (
    <span
      class={
        text() === BEST ? 'font-medium text-green-700 dark:text-green-400' : ''
      }
    >
      {text()}
    </span>
  );
}

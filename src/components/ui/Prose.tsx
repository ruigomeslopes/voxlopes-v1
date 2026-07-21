import type {ReactNode} from 'react';

export function Prose({children, className}: {children: ReactNode; className?: string}) {
  return (
    <div
      className={`prose prose-sm dark:prose-invert max-w-none prose-p:text-text-muted prose-headings:text-text prose-a:text-accent${className ? ` ${className}` : ''}`}
    >
      {children}
    </div>
  );
}

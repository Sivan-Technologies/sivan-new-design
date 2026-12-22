/// <reference types="vite/client" />

// Allow CSS custom properties (--p, --i, ...) in inline style objects.
import 'react';
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number;
  }
}

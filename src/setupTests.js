import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// No test.globals in vite.config.js, so React Testing Library's own afterEach-detection
// auto-cleanup never fires — do it explicitly so one test's render doesn't leak into the next.
afterEach(() => {
  cleanup();
});

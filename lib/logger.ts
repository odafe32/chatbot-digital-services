/**
 * Simple logger that outputs to the terminal console.
 * Works in Next.js dev server and Vercel production.
 * View logs in your terminal (npm run dev) or Vercel dashboard.
 */

const timestamp = () => new Date().toISOString();

export const logger = {
  info(message: string, ...args: unknown[]) {
    console.log(`[${timestamp}] INFO: ${message}`, ...args);
  },

  warn(message: string, ...args: unknown[]) {
    console.warn(`[${timestamp}] WARN: ${message}`, ...args);
  },

  error(message: string, ...args: unknown[]) {
    console.error(`[${timestamp}] ERROR: ${message}`, ...args);
  },

  debug(message: string, ...args: unknown[]) {
    if (process.env.NODE_ENV !== "production") {
      console.debug(`[${timestamp}] DEBUG: ${message}`, ...args);
    }
  },
};

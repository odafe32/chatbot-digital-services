import pino from "pino";

/**
 * Pino logger — outputs structured logs to the terminal console.
 * Works in Next.js dev server (terminal) and Vercel production (dashboard).
 *
 * Usage:
 *   logger.info("message")
 *   logger.info({ userId: "123" }, "user logged in")
 *   logger.warn("something concerning")
 *   logger.error({ err }, "something broke")
 */

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: process.env.NODE_ENV !== "production"
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
          ignore: "pid,hostname",
        },
      }
    : undefined,
});

export default logger;

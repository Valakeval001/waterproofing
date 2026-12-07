/**
 * Minimal structured logger. Emits single-line JSON in production (searchable in
 * Vercel logs) and short coloured lines in development. Never log secrets or full PII.
 */
type Level = "debug" | "info" | "warn" | "error";

function serialiseError(err: unknown) {
  if (err instanceof Error) return { name: err.name, message: err.message, stack: err.stack?.split("\n").slice(0, 5).join("\n") };
  return err;
}

const DEV_TAGS: Record<Level, string> = {
  debug: "\x1b[90m○",
  info: "\x1b[36mℹ",
  warn: "\x1b[33m⚠",
  error: "\x1b[31m⨯",
};
const RESET = "\x1b[0m";

function log(level: Level, message: string, context: Record<string, unknown> = {}) {
  if (level === "debug" && process.env.NODE_ENV === "production") return;
  const ctx = Object.fromEntries(Object.entries(context).map(([k, v]) => [k, k === "error" ? serialiseError(v) : v]));
  const fn = level === "error" ? console.error : level === "warn" ? console.warn : console.log;
  if (process.env.NODE_ENV === "production") {
    fn(JSON.stringify({ level, message, time: new Date().toISOString(), ...ctx }));
  } else {
    fn(`${DEV_TAGS[level]} ${message}${RESET}`, ...(Object.keys(ctx).length ? [ctx] : []));
  }
}

export const logger = {
  debug: (m: string, c?: Record<string, unknown>) => log("debug", m, c),
  info: (m: string, c?: Record<string, unknown>) => log("info", m, c),
  warn: (m: string, c?: Record<string, unknown>) => log("warn", m, c),
  error: (m: string, c?: Record<string, unknown>) => log("error", m, c),
};

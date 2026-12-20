import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  hooks: {
    // pino drops extra arguments after a plain message, so console style calls
    // such as logger.error("failed:", error) lost the error. Keep them.
    logMethod(args, method) {
      const [message, ...extra] = args;
      if (typeof message !== "string" || extra.length === 0 || /%[sdifjoO]/.test(message)) {
        return method.apply(this, args);
      }
      const err = extra.find((item) => item instanceof Error);
      const details = extra.filter((item) => item !== err);
      return method.call(this, { ...(err && { err }), ...(details.length > 0 && { details }) }, message);
    },
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers['x-admin-token']",
      "ADMIN_TOKEN",
      "DATABASE_URL",
      "*.ADMIN_TOKEN",
      "*.DATABASE_URL",
      "err.config.headers.Authorization"
    ],
    censor: "[REDACTED]",
  },
});

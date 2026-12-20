import { defineConfig } from "vitest/config";

// The suites authenticate with this token, so set it here instead of relying on the shell.
export default defineConfig({ test: { env: { ADMIN_TOKEN: "dev-secret" } } });

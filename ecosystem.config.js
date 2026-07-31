function requireEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
}

module.exports = {
  apps: [
    {
      name: requireEnv("PM2_APP_NAME"),
      script: requireEnv("PM2_SCRIPT"),
      args: requireEnv("PM2_ARGS"),
      cwd: requireEnv("PM2_CWD"),
      instances: Number(requireEnv("PM2_INSTANCES")),
      autorestart: requireEnv("PM2_AUTORESTART") === "true",
      watch: requireEnv("PM2_WATCH") === "true",
      max_memory_restart: requireEnv("PM2_MAX_MEMORY_RESTART"),
      env: {
        NODE_ENV: requireEnv("NODE_ENV"),
        PORT: requireEnv("PORT"),
        HOSTNAME: requireEnv("HOSTNAME"),
      },
      error_file: requireEnv("PM2_ERROR_LOG"),
      out_file: requireEnv("PM2_OUTPUT_LOG"),
      log_date_format: requireEnv("PM2_LOG_DATE_FORMAT"),
      merge_logs: requireEnv("PM2_MERGE_LOGS") === "true",
      log_type: requireEnv("PM2_LOG_TYPE"),
      max_restarts: Number(requireEnv("PM2_MAX_RESTARTS")),
      restart_delay: Number(requireEnv("PM2_RESTART_DELAY_MS")),
    },
  ],
};

module.exports = {
  apps: [
    {
      name: "ea-platform",
      script: "npm",
      args: "start",
      cwd: "/home/user/ea-tools-v2",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 6666,
      },
      // 日誌配置
      error_file: "/home/user/ea-tools-v2/logs/error.log",
      out_file: "/home/user/ea-tools-v2/logs/output.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      merge_logs: true,
      // 日誌輪轉配置
      log_type: "json",
      max_restarts: 10,
      restart_delay: 5000,
    },
  ],
};

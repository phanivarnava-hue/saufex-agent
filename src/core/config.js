/**
 * Configuration Manager
 * Loads and manages application configuration
 */

const path = require('path');
const fs = require('fs');

class Config {
  constructor() {
    this.projectRoot = path.join(__dirname, '../..');
    this.dataDir = path.join(this.projectRoot, 'data');
    this.configDir = path.join(this.projectRoot, 'config');

    // Load default configuration
    const defaultConfigPath = path.join(this.configDir, 'default.json');
    this.config = this.loadJSON(defaultConfigPath) || this.getDefaultConfig();

    // Override with environment variables
    this.applyEnvOverrides();
  }

  getDefaultConfig() {
    return {
      version: '1.0.0',
      data_dir: './data',
      ai: {
        provider: 'anthropic',
        default_model: 'claude-sonnet-4-5-20250929',
        default_temperature: 0.7,
        max_tokens: 2000,
        timeout: 60000
      },
      scheduling: {
        default_timezone: 'Europe/Brussels',
        check_interval_seconds: 60,
        max_posts_per_day: 3,
        min_interval_hours: 6
      },
      content: {
        min_uniqueness_score: 0.7,
        history_days: 30,
        fact_check_enabled: true
      },
      platforms: {
        linkedin: {
          rate_limit_per_day: 100,
          max_post_length: 3000,
          retry_attempts: 3,
          retry_delay_ms: 5000
        },
        youtube: {
          rate_limit_per_day: 50,
          max_description_length: 5000,
          retry_attempts: 3
        },
        soundcloud: {
          rate_limit_per_day: 50,
          max_description_length: 10000,
          retry_attempts: 3
        }
      },
      logging: {
        level: 'info',
        console_enabled: true,
        file_enabled: true,
        max_file_size_mb: 10,
        max_files: 30
      }
    };
  }

  loadJSON(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(content);
      }
    } catch (error) {
      console.warn(`Failed to load config from ${filePath}:`, error.message);
    }
    return null;
  }

  applyEnvOverrides() {
    if (process.env.SAUFEX_CONFIG_PATH) {
      const customConfig = this.loadJSON(process.env.SAUFEX_CONFIG_PATH);
      if (customConfig) {
        this.config = { ...this.config, ...customConfig };
      }
    }

    if (process.env.LOG_LEVEL) {
      this.config.logging.level = process.env.LOG_LEVEL;
    }

    if (process.env.TZ) {
      this.config.scheduling.default_timezone = process.env.TZ;
    }
  }

  get(key) {
    return key.split('.').reduce((obj, k) => obj?.[k], this.config);
  }

  set(key, value) {
    const keys = key.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, k) => {
      if (!obj[k]) obj[k] = {};
      return obj[k];
    }, this.config);
    target[lastKey] = value;
  }

  getPath(type) {
    const paths = {
      agents: path.join(this.dataDir, 'agents'),
      knowledge: path.join(this.dataDir, 'knowledge'),
      credentials: path.join(this.dataDir, 'credentials'),
      logs: path.join(this.dataDir, 'logs'),
      history: path.join(this.dataDir, 'history'),
      state: path.join(this.dataDir, 'state'),
      prompts: path.join(this.configDir, 'prompts')
    };
    return paths[type] || this.dataDir;
  }
}

module.exports = new Config();

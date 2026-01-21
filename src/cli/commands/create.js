/**
 * Create Command
 * Creates a new AI agent with specified configuration
 */

const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const storage = require('../../core/storage');
const globalConfig = require('../../core/config');

const AGENT_TYPES = ['educational', 'promotional', 'community', 'technical', 'news'];
const PLATFORMS = ['linkedin', 'youtube', 'soundcloud'];
const TONES = ['professional', 'casual', 'academic', 'inspiring'];

async function createCommand(name, options) {
  try {
    let agentConfig;

    if (options.interactive) {
      // Interactive mode with prompts
      agentConfig = await interactiveCreate();
    } else {
      // Direct mode with command-line options
      agentConfig = await directCreate(name, options);
    }

    // Validate configuration
    const validation = validateAgentConfig(agentConfig);
    if (!validation.valid) {
      console.error(chalk.red(`\n✗ Validation failed: ${validation.error}`));
      process.exit(1);
    }

    // Check if agent already exists
    const exists = await storage.exists('agents', agentConfig.name);
    if (exists) {
      console.error(chalk.red(`\n✗ Agent '${agentConfig.name}' already exists. Use 'update' command to modify it.`));
      process.exit(1);
    }

    // Create agent
    const spinner = ora(`Creating agent '${agentConfig.name}'...`).start();

    const agent = buildAgentObject(agentConfig);
    await storage.save('agents', agentConfig.name, agent);

    spinner.succeed(chalk.green(`Agent '${agentConfig.name}' created successfully!`));

    // Display configuration summary
    displayAgentSummary(agent);

    // Show next steps
    console.log(chalk.cyan('\nNext steps:'));
    console.log(chalk.gray(`  1. Configure platform credentials (if not done yet)`));
    console.log(chalk.gray(`  2. Start agent: ${chalk.white(`saufex-agent start ${agentConfig.name}`)}`));

  } catch (error) {
    console.error(chalk.red(`\n✗ Error creating agent: ${error.message}`));
    process.exit(1);
  }
}

async function interactiveCreate() {
  console.log(chalk.cyan('\n┌─────────────────────────────────────┐'));
  console.log(chalk.cyan('│  SAUFEX Agent Creator               │'));
  console.log(chalk.cyan('└─────────────────────────────────────┘\n'));

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Agent name:',
      validate: (input) => {
        if (!input) return 'Name is required';
        if (!/^[a-z0-9_-]+$/.test(input)) return 'Name must be lowercase alphanumeric with hyphens/underscores';
        return true;
      }
    },
    {
      type: 'list',
      name: 'type',
      message: 'Agent type:',
      choices: AGENT_TYPES
    },
    {
      type: 'checkbox',
      name: 'platforms',
      message: 'Select platforms (Space to select, Enter to confirm):',
      choices: PLATFORMS.map(p => ({ name: p, value: p })),
      validate: (input) => input.length > 0 || 'Select at least one platform'
    },
    {
      type: 'list',
      name: 'scheduleType',
      message: 'Posting schedule:',
      choices: [
        { name: 'Daily at specific time', value: 'daily' },
        { name: 'Multiple times per week', value: 'weekly' },
        { name: 'Custom cron expression', value: 'custom' }
      ]
    }
  ]);

  // Get schedule based on type
  let cron;
  if (answers.scheduleType === 'daily') {
    const { hour } = await inquirer.prompt([
      {
        type: 'number',
        name: 'hour',
        message: 'Hour (0-23):',
        default: 10,
        validate: (input) => (input >= 0 && input <= 23) || 'Hour must be 0-23'
      }
    ]);
    cron = `0 ${hour} * * *`;
  } else if (answers.scheduleType === 'weekly') {
    const { days, hour } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'days',
        message: 'Select days of the week:',
        choices: [
          { name: 'Monday', value: '1' },
          { name: 'Tuesday', value: '2' },
          { name: 'Wednesday', value: '3' },
          { name: 'Thursday', value: '4' },
          { name: 'Friday', value: '5' },
          { name: 'Saturday', value: '6' },
          { name: 'Sunday', value: '0' }
        ],
        validate: (input) => input.length > 0 || 'Select at least one day'
      },
      {
        type: 'number',
        name: 'hour',
        message: 'Hour (0-23):',
        default: 10,
        validate: (input) => (input >= 0 && input <= 23) || 'Hour must be 0-23'
      }
    ]);
    cron = `0 ${hour} * * ${days.join(',')}`;
  } else {
    const { customCron } = await inquirer.prompt([
      {
        type: 'input',
        name: 'customCron',
        message: 'Enter cron expression:',
        default: '0 10 * * *',
        validate: (input) => input.length > 0 || 'Cron expression is required'
      }
    ]);
    cron = customCron;
  }

  const { tone, instructions } = await inquirer.prompt([
    {
      type: 'list',
      name: 'tone',
      message: 'Content tone:',
      choices: TONES
    },
    {
      type: 'input',
      name: 'instructions',
      message: 'Custom instructions (optional):',
      default: getFocusAreaByType(answers.type)
    }
  ]);

  return {
    name: answers.name,
    type: answers.type,
    platforms: answers.platforms,
    cron,
    tone,
    instructions
  };
}

async function directCreate(name, options) {
  if (!name) {
    throw new Error('Agent name is required. Use --interactive for guided setup.');
  }

  if (!options.type) {
    throw new Error('Agent type is required. Use -t or --type option.');
  }

  const platforms = options.platforms ? options.platforms.split(',') : ['linkedin'];
  const cron = options.schedule || '0 10 * * *'; // Default: daily at 10 AM
  const tone = options.tone || 'professional';
  const instructions = options.instructions || getFocusAreaByType(options.type);

  return { name, type: options.type, platforms, cron, tone, instructions };
}

function validateAgentConfig(config) {
  if (!config.name || !/^[a-z0-9_-]+$/.test(config.name)) {
    return { valid: false, error: 'Invalid agent name. Use lowercase alphanumeric with hyphens/underscores.' };
  }

  if (!AGENT_TYPES.includes(config.type)) {
    return { valid: false, error: `Invalid agent type. Must be one of: ${AGENT_TYPES.join(', ')}` };
  }

  if (!config.platforms || config.platforms.length === 0) {
    return { valid: false, error: 'At least one platform is required.' };
  }

  for (const platform of config.platforms) {
    if (!PLATFORMS.includes(platform)) {
      return { valid: false, error: `Invalid platform: ${platform}. Must be one of: ${PLATFORMS.join(', ')}` };
    }
  }

  return { valid: true };
}

function buildAgentObject(config) {
  const now = new Date().toISOString();

  return {
    id: `${config.name}-${Date.now()}`,
    name: config.name,
    type: config.type,
    version: '1.0.0',
    created_at: now,
    updated_at: now,
    status: 'paused', // Start paused, user must explicitly start

    personality: {
      tone: config.tone || 'professional',
      style: getStyleByType(config.type),
      voice: getVoiceByType(config.type),
      custom_instructions: config.instructions
    },

    content_strategy: {
      focus_areas: getFocusAreasByType(config.type),
      hashtag_strategy: '#SAUFEX #FIMI #Disinformation #EUResilience',
      call_to_action: true
    },

    platforms: buildPlatformConfig(config.platforms),

    scheduling: {
      enabled: true,
      cron: config.cron,
      timezone: globalConfig.get('scheduling.default_timezone') || 'Europe/Brussels',
      intelligent_timing: false,
      avoid_weekends: false,
      max_posts_per_day: 1,
      min_interval_hours: 24
    },

    ai_config: {
      model: globalConfig.get('ai.default_model') || 'claude-sonnet-4-5-20250929',
      temperature: 0.7,
      max_tokens: 2000,
      system_prompt_template: config.type
    },

    knowledge_sources: [
      'data/knowledge/framework.json',
      'data/knowledge/key-concepts.json',
      'data/knowledge/use-cases.json'
    ],

    content_rules: {
      avoid_repetition_days: 30,
      min_uniqueness_score: 0.7,
      fact_check_required: true,
      approval_required: false
    },

    metrics: {
      total_posts: 0,
      last_post_at: null,
      next_post_at: null,
      success_rate: 0,
      error_count: 0
    }
  };
}

function buildPlatformConfig(platforms) {
  const platformConfig = {};

  platforms.forEach(platform => {
    platformConfig[platform] = {
      enabled: true,
      post_format: platform === 'linkedin' ? 'article' : 'description',
      credentials_ref: platform
    };
  });

  // Ensure all platforms exist (disabled if not selected)
  PLATFORMS.forEach(platform => {
    if (!platformConfig[platform]) {
      platformConfig[platform] = { enabled: false };
    }
  });

  return platformConfig;
}

function getStyleByType(type) {
  const styles = {
    educational: 'informative',
    promotional: 'persuasive',
    community: 'engaging',
    technical: 'detailed',
    news: 'timely'
  };
  return styles[type] || 'informative';
}

function getVoiceByType(type) {
  const voices = {
    educational: 'authoritative but accessible',
    promotional: 'inspiring and confident',
    community: 'warm and inclusive',
    technical: 'precise and expert',
    news: 'objective and urgent'
  };
  return voices[type] || 'professional';
}

function getFocusAreaByType(type) {
  const focus = {
    educational: 'Focus on explaining FIMI framework and EU policy on disinformation defense. Use clear examples.',
    promotional: 'Highlight SAUFEX impact and outcomes. Emphasize European resilience and unity.',
    community: 'Engage with SAUFEX consortium and broader community. Build connections and foster dialogue.',
    technical: 'Deep dive into SAUFEX mechanisms and technical implementations. Focus on standardization and automation.',
    news: 'Cover current FIMI events and real-world applications of SAUFEX framework. Timely and relevant.'
  };
  return focus[type] || 'Focus on SAUFEX mission and FIMI defense';
}

function getFocusAreasByType(type) {
  const areas = {
    educational: ['FIMI framework explanation', 'Disinformation detection techniques', 'EU resilience building', 'Real-world case studies'],
    promotional: ['SAUFEX impact and outcomes', 'European unity against disinformation', 'Success stories', 'Consortium achievements'],
    community: ['Stakeholder engagement', 'Consortium updates', 'Community building', 'Collaboration opportunities'],
    technical: ['Standardization frameworks', 'Knowledge database architecture', 'AI-supported detection', 'Technical protocols'],
    news: ['Current FIMI incidents', 'Policy developments', 'Real-world applications', 'Timely updates']
  };
  return areas[type] || ['FIMI framework', 'Disinformation defense', 'EU resilience'];
}

function displayAgentSummary(agent) {
  console.log(chalk.cyan('\nAgent Configuration:'));
  console.log(chalk.gray(`  Name: ${chalk.white(agent.name)}`));
  console.log(chalk.gray(`  Type: ${chalk.white(agent.type)}`));
  console.log(chalk.gray(`  Platforms: ${chalk.white(Object.keys(agent.platforms).filter(p => agent.platforms[p].enabled).join(', '))}`));
  console.log(chalk.gray(`  Schedule: ${chalk.white(agent.scheduling.cron)}`));
  console.log(chalk.gray(`  Tone: ${chalk.white(agent.personality.tone)}`));
  console.log(chalk.gray(`  Status: ${chalk.yellow(agent.status)}`));
}

module.exports = createCommand;

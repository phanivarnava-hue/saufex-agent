/**
 * Show Command
 * Displays detailed information about a specific agent
 */

const chalk = require('chalk');
const storage = require('../../core/storage');

async function showCommand(name, options) {
  try {
    const agent = await storage.load('agents', name);

    if (!agent) {
      console.error(chalk.red(`\n✗ Agent '${name}' not found.`));
      process.exit(1);
    }

    console.log(chalk.cyan(`\n┌─ Agent: ${name} ─────────────────────────`));
    console.log(chalk.gray(`│ ID: ${agent.id}`));
    console.log(chalk.gray(`│ Type: ${agent.type}`));
    console.log(chalk.gray(`│ Status: ${getStatusColor(agent.status)}`));
    console.log(chalk.gray(`│ Created: ${new Date(agent.created_at).toLocaleString()}`));
    console.log(chalk.gray(`│ Updated: ${new Date(agent.updated_at).toLocaleString()}`));
    console.log(chalk.cyan(`├─ Personality ──────────────────────────`));
    console.log(chalk.gray(`│ Tone: ${agent.personality.tone}`));
    console.log(chalk.gray(`│ Style: ${agent.personality.style}`));
    console.log(chalk.gray(`│ Voice: ${agent.personality.voice}`));
    console.log(chalk.gray(`│ Instructions: ${agent.personality.custom_instructions}`));
    console.log(chalk.cyan(`├─ Platforms ────────────────────────────`));

    Object.keys(agent.platforms).forEach(platform => {
      const config = agent.platforms[platform];
      if (config.enabled) {
        console.log(chalk.gray(`│ ✓ ${platform}: ${config.post_format || 'default'}`));
      }
    });

    console.log(chalk.cyan(`├─ Scheduling ───────────────────────────`));
    console.log(chalk.gray(`│ Cron: ${agent.scheduling.cron}`));
    console.log(chalk.gray(`│ Timezone: ${agent.scheduling.timezone}`));
    console.log(chalk.gray(`│ Max posts/day: ${agent.scheduling.max_posts_per_day}`));
    console.log(chalk.gray(`│ Min interval: ${agent.scheduling.min_interval_hours} hours`));

    console.log(chalk.cyan(`├─ Metrics ──────────────────────────────`));
    console.log(chalk.gray(`│ Total posts: ${agent.metrics.total_posts}`));
    console.log(chalk.gray(`│ Success rate: ${(agent.metrics.success_rate * 100).toFixed(1)}%`));
    console.log(chalk.gray(`│ Last post: ${agent.metrics.last_post_at || 'Never'}`));
    console.log(chalk.gray(`│ Next post: ${agent.metrics.next_post_at || 'Not scheduled'}`));

    if (options.full) {
      console.log(chalk.cyan(`├─ Content Strategy ─────────────────────`));
      console.log(chalk.gray(`│ Focus areas: ${agent.content_strategy.focus_areas.join(', ')}`));
      console.log(chalk.gray(`│ Hashtags: ${agent.content_strategy.hashtag_strategy}`));
      console.log(chalk.gray(`│ CTA: ${agent.content_strategy.call_to_action ? 'Yes' : 'No'}`));

      console.log(chalk.cyan(`├─ AI Configuration ─────────────────────`));
      console.log(chalk.gray(`│ Model: ${agent.ai_config.model}`));
      console.log(chalk.gray(`│ Temperature: ${agent.ai_config.temperature}`));
      console.log(chalk.gray(`│ Max tokens: ${agent.ai_config.max_tokens}`));
    }

    console.log(chalk.cyan(`└────────────────────────────────────────\n`));

  } catch (error) {
    console.error(chalk.red(`\n✗ Error showing agent: ${error.message}`));
    process.exit(1);
  }
}

function getStatusColor(status) {
  const colors = {
    active: chalk.green(status),
    paused: chalk.yellow(status),
    stopped: chalk.red(status),
    error: chalk.red(status)
  };
  return colors[status] || status;
}

module.exports = showCommand;

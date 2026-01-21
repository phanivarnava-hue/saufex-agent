/**
 * Update Command
 * Updates an existing agent's configuration
 */

const chalk = require('chalk');
const ora = require('ora');
const storage = require('../../core/storage');

async function updateCommand(name, options) {
  try {
    const agent = await storage.load('agents', name);

    if (!agent) {
      console.error(chalk.red(`\n✗ Agent '${name}' not found.`));
      process.exit(1);
    }

    const spinner = ora(`Updating agent '${name}'...`).start();

    // Apply updates
    if (options.type) {
      agent.type = options.type;
      agent.ai_config.system_prompt_template = options.type;
    }

    if (options.platforms) {
      const platforms = options.platforms.split(',');
      Object.keys(agent.platforms).forEach(p => {
        agent.platforms[p].enabled = platforms.includes(p);
      });
    }

    if (options.addPlatform) {
      if (agent.platforms[options.addPlatform]) {
        agent.platforms[options.addPlatform].enabled = true;
      }
    }

    if (options.removePlatform) {
      if (agent.platforms[options.removePlatform]) {
        agent.platforms[options.removePlatform].enabled = false;
      }
    }

    if (options.schedule) {
      agent.scheduling.cron = options.schedule;
    }

    if (options.instructions) {
      agent.personality.custom_instructions = options.instructions;
    }

    if (options.pause) {
      agent.status = 'paused';
    }

    if (options.resume) {
      agent.status = 'active';
    }

    // Update timestamp
    agent.updated_at = new Date().toISOString();

    // Save changes
    await storage.save('agents', name, agent);

    spinner.succeed(chalk.green(`Agent '${name}' updated successfully!`));

    // Show what was updated
    console.log(chalk.gray('\nChanges applied:'));
    if (options.type) console.log(chalk.gray(`  Type: ${options.type}`));
    if (options.platforms) console.log(chalk.gray(`  Platforms: ${options.platforms}`));
    if (options.addPlatform) console.log(chalk.gray(`  Added platform: ${options.addPlatform}`));
    if (options.removePlatform) console.log(chalk.gray(`  Removed platform: ${options.removePlatform}`));
    if (options.schedule) console.log(chalk.gray(`  Schedule: ${options.schedule}`));
    if (options.pause) console.log(chalk.gray(`  Status: paused`));
    if (options.resume) console.log(chalk.gray(`  Status: active`));

  } catch (error) {
    console.error(chalk.red(`\n✗ Error updating agent: ${error.message}`));
    process.exit(1);
  }
}

module.exports = updateCommand;

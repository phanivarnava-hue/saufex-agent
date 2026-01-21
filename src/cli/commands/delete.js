/**
 * Delete Command
 * Deletes an agent and optionally its history
 */

const chalk = require('chalk');
const inquirer = require('inquirer');
const storage = require('../../core/storage');

async function deleteCommand(name, options) {
  try {
    const agent = await storage.load('agents', name);

    if (!agent) {
      console.error(chalk.red(`\n✗ Agent '${name}' not found.`));
      process.exit(1);
    }

    // Confirm deletion unless --force
    if (!options.force) {
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: `Delete agent '${name}'? This cannot be undone.`,
          default: false
        }
      ]);

      if (!confirm) {
        console.log(chalk.yellow('\nDeletion cancelled.'));
        return;
      }
    }

    // Delete agent
    await storage.delete('agents', name);

    // Delete history unless --keep-history
    if (!options.keepHistory) {
      // Delete history files for this agent
      const histories = await storage.list('history');
      for (const historyFile of histories) {
        if (historyFile.includes(name)) {
          await storage.delete('history', historyFile);
        }
      }

      // Delete state
      await storage.delete('state', `${name}-state`);
    }

    console.log(chalk.green(`\n✓ Agent '${name}' deleted successfully.`));

    if (options.keepHistory) {
      console.log(chalk.gray('  (History preserved)'));
    }

  } catch (error) {
    console.error(chalk.red(`\n✗ Error deleting agent: ${error.message}`));
    process.exit(1);
  }
}

module.exports = deleteCommand;

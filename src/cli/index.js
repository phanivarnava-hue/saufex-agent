/**
 * SAUFEX Agent CLI
 * Main command router using Commander.js
 */

require('dotenv').config();
const { program } = require('commander');
const figlet = require('figlet');
const chalk = require('chalk');

// Import commands
const createCommand = require('./commands/create');
const listCommand = require('./commands/list');
const showCommand = require('./commands/show');
const deleteCommand = require('./commands/delete');
const startCommand = require('./commands/start');
const stopCommand = require('./commands/stop');
const statusCommand = require('./commands/status');
const logsCommand = require('./commands/logs');
const updateCommand = require('./commands/update');

// Display banner
console.log(chalk.cyan(figlet.textSync('SAUFEX AGENT', {
  font: 'Standard',
  horizontalLayout: 'default'
})));
console.log(chalk.gray('AI Orchestrator for Autonomous Social Media Content\n'));

// Configure CLI
program
  .name('saufex-agent')
  .description('CLI tool for managing autonomous AI content agents for SAUFEX')
  .version('1.0.0');

// Register commands
program
  .command('create [name]')
  .description('Create a new AI agent')
  .option('-t, --type <type>', 'Agent type (educational, promotional, community, technical, news)')
  .option('-p, --platforms <platforms>', 'Comma-separated platforms (linkedin,youtube,soundcloud)')
  .option('-s, --schedule <cron>', 'Cron expression for scheduling')
  .option('-i, --interactive', 'Interactive mode with prompts')
  .option('--tone <tone>', 'Content tone (professional, casual, academic, inspiring)')
  .option('--instructions <text>', 'Custom instructions for the agent')
  .action(createCommand);

program
  .command('list')
  .description('List all agents')
  .option('--status <status>', 'Filter by status (active, paused, stopped)')
  .option('--type <type>', 'Filter by type')
  .option('--format <format>', 'Output format (table, json)', 'table')
  .action(listCommand);

program
  .command('show <name>')
  .description('Show details of a specific agent')
  .option('--full', 'Show full configuration')
  .option('--history <limit>', 'Show recent posts (default: 10)', '10')
  .action(showCommand);

program
  .command('update <name>')
  .description('Update an existing agent')
  .option('-t, --type <type>', 'Change agent type')
  .option('-p, --platforms <platforms>', 'Update platforms')
  .option('-s, --schedule <cron>', 'Update schedule')
  .option('--add-platform <platform>', 'Add a platform')
  .option('--remove-platform <platform>', 'Remove a platform')
  .option('--instructions <text>', 'Update instructions')
  .option('--pause', 'Pause agent')
  .option('--resume', 'Resume agent')
  .action(updateCommand);

program
  .command('delete <name>')
  .description('Delete an agent')
  .option('-f, --force', 'Skip confirmation')
  .option('--keep-history', 'Keep post history')
  .action(deleteCommand);

program
  .command('start [name]')
  .description('Start an agent or all agents')
  .option('--all', 'Start all agents')
  .option('--daemon', 'Run as background daemon')
  .option('--once', 'Post once immediately then stop')
  .action(startCommand);

program
  .command('stop [name]')
  .description('Stop a running agent or all agents')
  .option('--all', 'Stop all agents')
  .option('--force', 'Force stop')
  .action(stopCommand);

program
  .command('status [name]')
  .description('Show agent status')
  .option('--all', 'Show all agents')
  .option('--watch', 'Watch in real-time')
  .action(statusCommand);

program
  .command('logs <name>')
  .description('View agent logs')
  .option('-f, --follow', 'Follow log output')
  .option('-n, --lines <number>', 'Number of lines (default: 50)', '50')
  .option('--level <level>', 'Filter by log level (info, warn, error)')
  .option('--date <date>', 'Specific date')
  .action(logsCommand);

// Parse command line arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}

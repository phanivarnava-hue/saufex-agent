/**
 * List Command
 * Lists all agents with optional filtering
 */

const chalk = require('chalk');
const Table = require('cli-table3');
const storage = require('../../core/storage');

async function listCommand(options) {
  try {
    // Load all agents
    const agents = await storage.loadAll('agents');

    if (agents.length === 0) {
      console.log(chalk.yellow('\nNo agents found. Create one with: saufex-agent create'));
      return;
    }

    // Apply filters
    let filtered = agents;

    if (options.status) {
      filtered = filtered.filter(a => a.status === options.status);
    }

    if (options.type) {
      filtered = filtered.filter(a => a.type === options.type);
    }

    if (filtered.length === 0) {
      console.log(chalk.yellow(`\nNo agents match the filter criteria.`));
      return;
    }

    // Display results
    if (options.format === 'json') {
      console.log(JSON.stringify(filtered, null, 2));
    } else {
      displayTable(filtered);
    }

  } catch (error) {
    console.error(chalk.red(`\n✗ Error listing agents: ${error.message}`));
    process.exit(1);
  }
}

function displayTable(agents) {
  const table = new Table({
    head: [
      chalk.cyan('Name'),
      chalk.cyan('Type'),
      chalk.cyan('Status'),
      chalk.cyan('Platforms'),
      chalk.cyan('Posts'),
      chalk.cyan('Last Post')
    ],
    colWidths: [15, 15, 10, 20, 8, 20]
  });

  agents.forEach(agent => {
    const platforms = Object.keys(agent.platforms)
      .filter(p => agent.platforms[p].enabled)
      .map(p => p.substring(0, 2).toUpperCase())
      .join(', ');

    const status = getStatusColor(agent.status);
    const lastPost = agent.metrics.last_post_at
      ? new Date(agent.metrics.last_post_at).toLocaleDateString()
      : 'Never';

    table.push([
      agent.name,
      agent.type,
      status,
      platforms,
      agent.metrics.total_posts,
      lastPost
    ]);
  });

  console.log('');
  console.log(table.toString());
  console.log(chalk.gray(`\nTotal: ${agents.length} agent(s)\n`));
}

function getStatusColor(status) {
  const colors = {
    active: chalk.green('Active'),
    paused: chalk.yellow('Paused'),
    stopped: chalk.red('Stopped'),
    error: chalk.red('Error')
  };
  return colors[status] || status;
}

module.exports = listCommand;

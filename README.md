# SAUFEX Agent - AI Orchestrator for Autonomous Social Media Content

> CLI tool for managing autonomous AI content agents for SAUFEX social media presence

## Overview

SAUFEX Agent is a CLI-based AI orchestrator that creates and manages autonomous content-posting agents for SAUFEX's social media platforms (LinkedIn, YouTube, SoundCloud). Each agent has a distinct content personality (Educational, Promotional, Community, Technical, News) and posts autonomously without manual approval.

## Features (Phase 1)

✅ **Agent CRUD Operations**
- Create agents with different personalities and configurations
- List all agents in a formatted table
- View detailed agent information
- Update agent settings
- Delete agents

✅ **Multi-Platform Support**
- LinkedIn (articles and posts)
- YouTube (video descriptions)
- SoundCloud (episode descriptions)

✅ **Scheduling Configuration**
- Cron-based scheduling
- Daily/weekly posting schedules
- Timezone support

✅ **Beautiful CLI**
- Interactive agent creation with prompts
- Colorized output
- Formatted tables
- Spinners and progress indicators

## Installation

```bash
# Clone the repository
git clone https://github.com/phanivarnava-hue/saufex-agent.git
cd saufex-agent

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
# ANTHROPIC_API_KEY=your_key_here
```

## Usage

### Create an Agent

**Interactive mode:**
```bash
node bin/saufex-agent.js create --interactive
```

**Direct mode:**
```bash
node bin/saufex-agent.js create educational \
  -t educational \
  -p linkedin,youtube \
  -s "0 10 * * 1,3,5" \
  --tone professional
```

### List All Agents

```bash
node bin/saufex-agent.js list
```

### View Agent Details

```bash
node bin/saufex-agent.js show educational
```

### Update an Agent

```bash
node bin/saufex-agent.js update educational \
  --add-platform soundcloud \
  --schedule "0 14 * * *"
```

### Delete an Agent

```bash
node bin/saufex-agent.js delete educational --force
```

## Agent Types

- **Educational**: Explains FIMI/SAUFEX concepts with clear examples
- **Promotional**: Highlights impact and outcomes
- **Community**: Engagement and consortium updates
- **Technical**: Deep dives into mechanisms and implementations
- **News**: Current events and real-world applications

## Project Structure

```
saufex-agent/
├── bin/
│   └── saufex-agent.js         # CLI entry point
├── src/
│   ├── cli/
│   │   ├── index.js            # Command router
│   │   └── commands/           # Command implementations
│   ├── core/
│   │   ├── storage.js          # JSON file operations
│   │   └── config.js           # Configuration management
│   ├── ai/                     # AI integration (Phase 3)
│   ├── platforms/              # Platform APIs (Phase 4-7)
│   ├── knowledge/              # Knowledge base (Phase 2)
│   └── utils/                  # Utilities
├── data/
│   ├── agents/                 # Agent JSON files
│   ├── knowledge/              # SAUFEX knowledge base
│   ├── credentials/            # Encrypted credentials
│   ├── logs/                   # Activity logs
│   └── history/                # Posted content
├── config/
│   └── default.json            # Default configuration
└── package.json
```

## Development Roadmap

### ✅ Phase 1: Project Setup & CLI Foundation (Complete)
- Project structure
- CLI commands (create, list, show, update, delete)
- Storage system
- Agent schema

### 🚧 Phase 2: SAUFEX Knowledge Base (Upcoming)
- Extract SAUFEX framework information
- Create structured JSON knowledge files
- Knowledge loader system

### 📋 Phase 3: AI Content Generation
- Claude API integration
- Content generation workflow
- Platform-specific adaptation

### 📋 Phase 4: LinkedIn Integration
- OAuth 2.0 authentication
- Post creation API
- Credential encryption

### 📋 Phase 5-6: Scheduling & Autonomous Operation
- Cron-based scheduler
- Autonomous posting loop
- Status monitoring
- Logging system

### 📋 Phase 7: YouTube & SoundCloud
- YouTube API integration
- SoundCloud API integration
- Multi-platform posting

### 📋 Phase 8: Production Polish
- Error handling improvements
- Rate limiting
- Metrics tracking
- Comprehensive documentation

## Tech Stack

- **Node.js** - Runtime environment
- **Commander.js** - CLI framework
- **Inquirer** - Interactive prompts
- **Chalk** - Terminal colors
- **Ora** - Spinners
- **CLI-table3** - Formatted tables
- **@anthropic-ai/sdk** - Claude API (Phase 3+)
- **winston** - Logging (Phase 5+)

## Configuration

The system uses a hierarchical configuration:
1. `config/default.json` - Default settings
2. Environment variables (`.env`)
3. Command-line options

### Environment Variables

```env
# Required
ANTHROPIC_API_KEY=sk-ant-xxx

# Optional
SAUFEX_MASTER_KEY=<encryption-key>
LOG_LEVEL=info
TZ=Europe/Brussels
```

## About SAUFEX

**SAUFEX** (Secure Automated Unified Framework for Exchange) is a comprehensive framework for building European resilience against Foreign Information Manipulation and Interference (FIMI). This orchestrator automates SAUFEX's social media presence to educate about disinformation defense, promote EU resilience, and engage with stakeholders.

## Contributing

This project is in active development. Contributions and feedback are welcome!

## License

MIT

---

🤖 Built with [Claude Code](https://claude.com/claude-code)

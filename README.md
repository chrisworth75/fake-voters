# Fake Voters

A realistic load testing tool for the Vote application. Simulates user behavior including registration, voting, and vote changes at configurable rates.

## Features

- **Realistic User Simulation**: Generates users with creative names (e.g., HappyTiger42, CleverDolphin789)
- **Configurable Load**: Control users per second and test duration
- **Intelligent Voting Behavior**:
  - Users don't vote on every poll (80% probability by default)
  - Random delays between actions (500-3000ms) to simulate human behavior
  - 15% chance users will change their vote after voting
- **Real-time Statistics**: Live updates every 10 seconds during test
- **Comprehensive Reporting**: Detailed summary with success rates and voting patterns
- **Flexible Configuration**: Command-line args, environment variables, or config file

## Installation

```bash
cd /Users/chris/dev-vote/fake-voters
npm install
```

## Quick Start

### Basic Usage (Default Settings)

```bash
npm start
```

This runs with defaults:
- 5 users per second
- 60 minute duration
- API at http://localhost:8085/api

### Quick Test

```bash
npm test
```

This runs a quick 10-second test with 2 users/second.

## Usage Options

### Command Line Arguments

```bash
node index.js [options]

Options:
  --rate <number>       Users per second (default: 5)
  --duration <minutes>  Test duration in minutes (default: 60)
  --api-url <url>       API base URL (default: http://localhost:8085/api)
  --verbose             Enable verbose logging (shows each user action)
  --log-file            Write all logs to file
  --help                Show help message
```

### Examples

**Short stress test (10 users/sec for 5 minutes):**
```bash
node index.js --rate 10 --duration 5
```

**Long soak test (3 users/sec for 2 hours):**
```bash
node index.js --rate 3 --duration 120
```

**Verbose mode to see all user actions:**
```bash
node index.js --rate 2 --duration 1 --verbose
```

**Test against remote API:**
```bash
node index.js --api-url http://my-server:8085/api --rate 5 --duration 10
```

**Enable file logging:**
```bash
node index.js --log-file --rate 5 --duration 30
```

### Environment Variables

Alternatively, configure via environment variables:

```bash
export USERS_PER_SECOND=5
export DURATION_MINUTES=60
export API_BASE_URL=http://localhost:8085/api
export VERBOSE=true
export LOG_TO_FILE=true

node index.js
```

## Configuration File

Edit `config/config.js` to customize:

- **User behavior probabilities**:
  - `voteOnPollProbability`: Chance user votes on each poll (default: 0.8)
  - `changeVoteProbability`: Chance user changes their vote (default: 0.15)

- **Timing**:
  - `minDelayBetweenActions`: Minimum delay in ms (default: 500)
  - `maxDelayBetweenActions`: Maximum delay in ms (default: 3000)

- **Name generation**:
  - Add/modify adjectives and nouns for username generation

## Output

### During Test

Every 10 seconds, you'll see status updates:

```
--- Status Update (30s elapsed) ---
  Users: 150 total | 145 successful | 5 failed | 8 active
  Votes: 580 placed | 87 changed
  Rate: 5.00 users/sec (actual)
```

### Final Report

At completion, a detailed summary is displayed:

```
============================================================
FAKE VOTERS - Load Test Complete
============================================================

Duration: 600.45 seconds

User Statistics:
  - Total Users: 3000
  - Successful: 2985 (99.50%)
  - Failed: 15
  - Actual Rate: 4.99 users/second

Voting Statistics:
  - Total Votes: 11940
  - Votes Changed: 1791
  - Avg Votes/User: 4.00

Errors (showing first 10):
  - HappyTiger123: Connection timeout
  ... and 5 more errors
============================================================
```

## How It Works

1. **User Registration**: Each simulated user generates a unique username and registers
2. **Login**: User logs in (gets user ID)
3. **Poll Retrieval**: Fetches available polls
4. **Voting**: For each poll:
   - 80% chance to vote on the poll
   - Random delay between actions (500-3000ms)
   - Selects a random option
   - 15% chance to change vote after initial vote
5. **Statistics**: All results are tracked and reported

## Realistic Behavior

The tool simulates real user patterns:

- **Varied usernames**: Combination of adjectives, nouns, and numbers
- **Human-like delays**: Random pauses between actions
- **Not all users vote on everything**: 20% skip probability per poll
- **Vote changes**: 15% of users change their mind
- **Concurrent users**: Multiple users active simultaneously

## Logs

With `--log-file` enabled, detailed logs are saved to:
```
logs/load-test.log
```

This includes all verbose output even when not displayed to console.

## Stopping the Test

Press `Ctrl+C` to gracefully stop the test. Active user simulations will complete before shutting down.

## Requirements

- Node.js 18+
- Vote API must be running and accessible
- Sufficient database capacity for the load

## Performance Tips

- Start with lower rates (1-2 users/sec) to verify everything works
- Monitor API and database performance during tests
- Use `--verbose` for debugging, but disable for high-load tests
- File logging (`--log-file`) useful for post-test analysis

## Troubleshooting

**"Failed to connect to API"**
- Ensure Vote API is running: `docker ps | grep vote-api`
- Check API URL is correct
- Verify API is accessible: `curl http://localhost:8085/api/polls`

**High failure rate**
- API may be overloaded - reduce `--rate`
- Check database capacity
- Review errors in final report

**Test runs too fast/slow**
- Adjust `--rate` parameter
- Check `minDelayBetweenActions` and `maxDelayBetweenActions` in config

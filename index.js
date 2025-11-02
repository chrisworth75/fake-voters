#!/usr/bin/env node

const config = require('./config/config');
const VoteApiClient = require('./lib/api-client');
const Logger = require('./lib/logger');
const LoadGenerator = require('./lib/load-generator');

// Parse command line arguments
const args = process.argv.slice(2);
const options = {};

for (let i = 0; i < args.length; i++) {
    if (args[i] === '--rate' && args[i + 1]) {
        options.usersPerSecond = parseInt(args[i + 1]);
        i++;
    } else if (args[i] === '--duration' && args[i + 1]) {
        options.durationMinutes = parseInt(args[i + 1]);
        i++;
    } else if (args[i] === '--api-url' && args[i + 1]) {
        options.apiBaseUrl = args[i + 1];
        i++;
    } else if (args[i] === '--verbose') {
        options.verbose = true;
    } else if (args[i] === '--log-file') {
        options.logToFile = true;
    } else if (args[i] === '--help') {
        printHelp();
        process.exit(0);
    }
}

function printHelp() {
    console.log(`
Fake Voters - Load Testing Tool for Vote Application

Usage: node index.js [options]

Options:
  --rate <number>       Users per second (default: 5)
  --duration <minutes>  Test duration in minutes (default: 60)
  --api-url <url>       API base URL (default: http://localhost:8085/api)
  --verbose             Enable verbose logging
  --log-file            Write logs to file
  --help                Show this help message

Environment Variables:
  USERS_PER_SECOND      Same as --rate
  DURATION_MINUTES      Same as --duration
  API_BASE_URL          Same as --api-url
  VERBOSE               Set to 'true' for verbose output
  LOG_TO_FILE           Set to 'true' to enable file logging

Examples:
  # Run with defaults (5 users/sec for 60 minutes)
  node index.js

  # Run quick test (2 users/sec for 1 minute)
  node index.js --rate 2 --duration 1

  # Run high load test (10 users/sec for 30 minutes with verbose logging)
  node index.js --rate 10 --duration 30 --verbose

  # Run against different API endpoint
  node index.js --api-url http://my-server:8085/api
`);
}

async function main() {
    // Apply command line overrides
    const usersPerSecond = options.usersPerSecond || config.usersPerSecond;
    const durationMinutes = options.durationMinutes || config.durationMinutes;
    const apiBaseUrl = options.apiBaseUrl || config.apiBaseUrl;

    if (options.verbose !== undefined) {
        config.logging.verbose = options.verbose;
    }
    if (options.logToFile !== undefined) {
        config.logging.logToFile = options.logToFile;
    }

    // Initialize components
    const logger = new Logger();
    const apiClient = new VoteApiClient(apiBaseUrl);
    const loadGenerator = new LoadGenerator(apiClient, logger);

    // Verify API is accessible
    logger.info('Verifying API connection...');
    const pollsTest = await apiClient.getAllPolls();

    if (!pollsTest.success) {
        logger.error(`Failed to connect to API at ${apiBaseUrl}`);
        logger.error(`Error: ${pollsTest.error}`);
        logger.error('\nPlease ensure the Vote API is running and accessible.');
        process.exit(1);
    }

    logger.info(`API connection successful - found ${pollsTest.data.length} polls`);

    // Start load test
    try {
        await loadGenerator.runLoadTest(usersPerSecond, durationMinutes);
        logger.info('\nLoad test completed successfully!');
    } catch (error) {
        logger.error(`Load test failed: ${error.message}`);
        logger.error(error.stack);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nReceived SIGINT - shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n\nReceived SIGTERM - shutting down gracefully...');
    process.exit(0);
});

// Run the main function
main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});

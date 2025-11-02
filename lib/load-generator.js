const UserSimulator = require('./user-simulator');

class LoadGenerator {
    constructor(apiClient, logger) {
        this.apiClient = apiClient;
        this.logger = logger;
        this.stats = {
            totalUsers: 0,
            successfulUsers: 0,
            failedUsers: 0,
            totalVotes: 0,
            totalVotesChanged: 0,
            errors: [],
            startTime: null,
            endTime: null
        };
    }

    async runLoadTest(usersPerSecond, durationMinutes) {
        const durationMs = durationMinutes * 60 * 1000;
        const intervalMs = 1000 / usersPerSecond;
        const totalUsers = Math.floor(usersPerSecond * durationMinutes * 60);

        this.logger.summary(`\n${'='.repeat(60)}`);
        this.logger.summary('FAKE VOTERS - Load Test Starting');
        this.logger.summary(`${'='.repeat(60)}`);
        this.logger.summary(`Configuration:`);
        this.logger.summary(`  - Target Rate: ${usersPerSecond} users/second`);
        this.logger.summary(`  - Duration: ${durationMinutes} minutes`);
        this.logger.summary(`  - Estimated Total Users: ~${totalUsers}`);
        this.logger.summary(`  - Interval: ${intervalMs.toFixed(2)}ms between users`);
        this.logger.summary(`${'='.repeat(60)}\n`);

        this.stats.startTime = Date.now();
        const endTime = this.stats.startTime + durationMs;

        let userCount = 0;
        const activeSimulations = new Set();

        // Set up periodic status updates
        const statusInterval = setInterval(() => {
            this.printStatus(activeSimulations.size);
        }, 10000); // Every 10 seconds

        return new Promise((resolve) => {
            const launchInterval = setInterval(async () => {
                const currentTime = Date.now();

                // Check if we should stop launching new users
                if (currentTime >= endTime) {
                    clearInterval(launchInterval);
                    this.logger.info('\nStopping user launches - duration reached');

                    // Wait for all active simulations to complete
                    const checkCompletion = setInterval(() => {
                        if (activeSimulations.size === 0) {
                            clearInterval(checkCompletion);
                            clearInterval(statusInterval);
                            this.stats.endTime = Date.now();
                            this.printFinalReport();
                            resolve(this.stats);
                        } else {
                            this.logger.info(`Waiting for ${activeSimulations.size} users to complete...`);
                        }
                    }, 1000);

                    return;
                }

                // Launch a new user simulation
                userCount++;
                this.stats.totalUsers++;

                const simulator = new UserSimulator(this.apiClient, this.logger);
                const simulationId = `user-${userCount}`;
                activeSimulations.add(simulationId);

                // Run simulation asynchronously
                simulator.simulateUser().then((result) => {
                    activeSimulations.delete(simulationId);

                    if (result.success) {
                        this.stats.successfulUsers++;
                        this.stats.totalVotes += result.votesPlaced || 0;
                        this.stats.totalVotesChanged += result.votesChanged || 0;
                    } else {
                        this.stats.failedUsers++;
                        this.stats.errors.push({
                            username: result.username,
                            error: result.error
                        });
                    }
                }).catch((error) => {
                    activeSimulations.delete(simulationId);
                    this.stats.failedUsers++;
                    this.stats.errors.push({
                        username: simulationId,
                        error: error.message
                    });
                    this.logger.error(`Simulation ${simulationId} crashed: ${error.message}`);
                });

            }, intervalMs);
        });
    }

    printStatus(activeUsers) {
        const elapsed = ((Date.now() - this.stats.startTime) / 1000).toFixed(0);
        const actualRate = (this.stats.totalUsers / (elapsed || 1)).toFixed(2);

        this.logger.info(`\n--- Status Update (${elapsed}s elapsed) ---`);
        this.logger.info(`  Users: ${this.stats.totalUsers} total | ${this.stats.successfulUsers} successful | ${this.stats.failedUsers} failed | ${activeUsers} active`);
        this.logger.info(`  Votes: ${this.stats.totalVotes} placed | ${this.stats.totalVotesChanged} changed`);
        this.logger.info(`  Rate: ${actualRate} users/sec (actual)`);
    }

    printFinalReport() {
        const totalDurationSec = (this.stats.endTime - this.stats.startTime) / 1000;
        const actualRate = this.stats.totalUsers / totalDurationSec;
        const successRate = (this.stats.successfulUsers / this.stats.totalUsers * 100).toFixed(2);
        const avgVotesPerUser = (this.stats.totalVotes / this.stats.successfulUsers).toFixed(2);

        this.logger.summary(`\n${'='.repeat(60)}`);
        this.logger.summary('FAKE VOTERS - Load Test Complete');
        this.logger.summary(`${'='.repeat(60)}`);
        this.logger.summary(`\nDuration: ${totalDurationSec.toFixed(2)} seconds`);
        this.logger.summary(`\nUser Statistics:`);
        this.logger.summary(`  - Total Users: ${this.stats.totalUsers}`);
        this.logger.summary(`  - Successful: ${this.stats.successfulUsers} (${successRate}%)`);
        this.logger.summary(`  - Failed: ${this.stats.failedUsers}`);
        this.logger.summary(`  - Actual Rate: ${actualRate.toFixed(2)} users/second`);
        this.logger.summary(`\nVoting Statistics:`);
        this.logger.summary(`  - Total Votes: ${this.stats.totalVotes}`);
        this.logger.summary(`  - Votes Changed: ${this.stats.totalVotesChanged}`);
        this.logger.summary(`  - Avg Votes/User: ${avgVotesPerUser}`);

        if (this.stats.errors.length > 0) {
            this.logger.summary(`\nErrors (showing first 10):`);
            const errorSample = this.stats.errors.slice(0, 10);
            errorSample.forEach(err => {
                this.logger.summary(`  - ${err.username}: ${err.error}`);
            });
            if (this.stats.errors.length > 10) {
                this.logger.summary(`  ... and ${this.stats.errors.length - 10} more errors`);
            }
        }

        this.logger.summary(`${'='.repeat(60)}\n`);
    }
}

module.exports = LoadGenerator;

const config = require('../config/config');

class UserSimulator {
    constructor(apiClient, logger) {
        this.apiClient = apiClient;
        this.logger = logger;
        this.usernameCounter = 0;
    }

    generateUsername() {
        const { adjectives, nouns } = config.namePool;
        const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const number = Math.floor(Math.random() * 9999);
        return `${adjective}${noun}${number}`;
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    randomDelay() {
        const min = config.userBehavior.minDelayBetweenActions;
        const max = config.userBehavior.maxDelayBetweenActions;
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    selectRandomOption(poll) {
        if (!poll.options || poll.options.length === 0) {
            return null;
        }
        const randomIndex = Math.floor(Math.random() * poll.options.length);
        return poll.options[randomIndex];
    }

    async simulateUser() {
        const startTime = Date.now();
        const username = this.generateUsername();

        this.logger.verbose(`[${username}] Starting simulation`);

        try {
            // Step 1: Register user
            this.logger.verbose(`[${username}] Registering...`);
            const registerResult = await this.apiClient.registerUser(username);

            if (!registerResult.success) {
                this.logger.error(`[${username}] Registration failed: ${registerResult.error}`);
                return {
                    success: false,
                    username,
                    duration: Date.now() - startTime,
                    error: 'Registration failed'
                };
            }

            const user = registerResult.data;
            this.logger.verbose(`[${username}] Registered successfully with ID: ${user.id}`);

            // Small delay after registration (human-like behavior)
            await this.delay(this.randomDelay());

            // Step 2: Get all polls
            this.logger.verbose(`[${username}] Fetching polls...`);
            const pollsResult = await this.apiClient.getAllPolls();

            if (!pollsResult.success) {
                this.logger.error(`[${username}] Failed to fetch polls: ${pollsResult.error}`);
                return {
                    success: false,
                    username,
                    duration: Date.now() - startTime,
                    error: 'Failed to fetch polls'
                };
            }

            const polls = pollsResult.data;
            this.logger.verbose(`[${username}] Found ${polls.length} polls`);

            // Step 3: Vote on polls (with probability)
            let votesPlaced = 0;
            let votesChanged = 0;

            for (const poll of polls) {
                // Decide whether to vote on this poll
                if (Math.random() > config.userBehavior.voteOnPollProbability) {
                    this.logger.verbose(`[${username}] Skipping poll: ${poll.question}`);
                    continue;
                }

                await this.delay(this.randomDelay());

                // Select a random option
                const option = this.selectRandomOption(poll);
                if (!option) {
                    this.logger.verbose(`[${username}] No options available for poll ${poll.id}`);
                    continue;
                }

                this.logger.verbose(`[${username}] Voting on "${poll.question}" - Option: ${option.optionLabel}`);

                const voteResult = await this.apiClient.castVote(user.id, poll.id, option.id);

                if (voteResult.success) {
                    votesPlaced++;
                    this.logger.verbose(`[${username}] Vote placed successfully`);

                    // Randomly decide to change vote
                    if (Math.random() < config.userBehavior.changeVoteProbability) {
                        await this.delay(this.randomDelay());

                        // Pick a different option
                        const newOption = this.selectRandomOption(poll);
                        if (newOption && newOption.id !== option.id) {
                            this.logger.verbose(`[${username}] Changing vote to option: ${newOption.optionLabel}`);

                            const changeResult = await this.apiClient.castVote(user.id, poll.id, newOption.id);
                            if (changeResult.success) {
                                votesChanged++;
                                this.logger.verbose(`[${username}] Vote changed successfully`);
                            }
                        }
                    }
                } else {
                    this.logger.error(`[${username}] Failed to vote: ${voteResult.error}`);
                }
            }

            const duration = Date.now() - startTime;
            this.logger.info(`[${username}] Completed - ${votesPlaced} votes (${votesChanged} changed) in ${duration}ms`);

            return {
                success: true,
                username,
                userId: user.id,
                votesPlaced,
                votesChanged,
                duration
            };

        } catch (error) {
            this.logger.error(`[${username}] Unexpected error: ${error.message}`);
            return {
                success: false,
                username,
                duration: Date.now() - startTime,
                error: error.message
            };
        }
    }
}

module.exports = UserSimulator;

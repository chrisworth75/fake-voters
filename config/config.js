module.exports = {
    // API Configuration
    apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:8085/api',

    // Load Configuration
    usersPerSecond: parseInt(process.env.USERS_PER_SECOND) || 5,
    durationMinutes: parseInt(process.env.DURATION_MINUTES) || 60,

    // User Behavior Configuration
    userBehavior: {
        // Probability that a user will vote on each poll (0-1)
        voteOnPollProbability: 0.8,

        // Average time between actions in milliseconds
        minDelayBetweenActions: 500,
        maxDelayBetweenActions: 3000,

        // Percentage of users who will change their vote
        changeVoteProbability: 0.15,
    },

    // Name generation pools for realistic usernames
    namePool: {
        adjectives: [
            'Happy', 'Clever', 'Swift', 'Bold', 'Wise', 'Cool', 'Brave', 'Quick',
            'Smart', 'Bright', 'Sharp', 'Keen', 'Agile', 'Sleek', 'Vivid', 'Zesty',
            'Jolly', 'Lively', 'Perky', 'Snappy', 'Spry', 'Witty', 'Chipper', 'Dapper',
            'Eager', 'Fancy', 'Giddy', 'Jaunty', 'Merry', 'Nifty', 'Peppy', 'Quirky',
            'Sassy', 'Spunky', 'Zany', 'Bouncy', 'Cheery', 'Dashing', 'Frisky', 'Groovy'
        ],
        nouns: [
            'Tiger', 'Eagle', 'Lion', 'Wolf', 'Bear', 'Hawk', 'Fox', 'Owl',
            'Panda', 'Koala', 'Otter', 'Dolphin', 'Penguin', 'Falcon', 'Raven', 'Phoenix',
            'Dragon', 'Unicorn', 'Griffin', 'Leopard', 'Cheetah', 'Panther', 'Jaguar', 'Lynx',
            'Badger', 'Weasel', 'Ferret', 'Marten', 'Stoat', 'Mongoose', 'Meerkat', 'Lemur',
            'Raccoon', 'Squirrel', 'Chipmunk', 'Beaver', 'Platypus', 'Hedgehog', 'Porcupine', 'Armadillo'
        ]
    },

    // Logging Configuration
    logging: {
        enabled: true,
        verbose: process.env.VERBOSE === 'true',
        logToFile: process.env.LOG_TO_FILE === 'true',
        logFilePath: './logs/load-test.log'
    }
};

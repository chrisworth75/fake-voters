const fs = require('fs');
const path = require('path');
const config = require('../config/config');

class Logger {
    constructor() {
        this.config = config.logging;
        this.logFile = null;

        if (this.config.logToFile) {
            const logDir = path.dirname(this.config.logFilePath);
            if (!fs.existsSync(logDir)) {
                fs.mkdirSync(logDir, { recursive: true });
            }
            this.logFile = this.config.logFilePath;
        }
    }

    formatMessage(level, message) {
        const timestamp = new Date().toISOString();
        return `[${timestamp}] [${level}] ${message}`;
    }

    writeToFile(message) {
        if (this.logFile) {
            fs.appendFileSync(this.logFile, message + '\n');
        }
    }

    log(level, message, forceConsole = false) {
        if (!this.config.enabled && !forceConsole) return;

        const formatted = this.formatMessage(level, message);

        if (forceConsole || this.config.enabled) {
            console.log(formatted);
        }

        this.writeToFile(formatted);
    }

    info(message) {
        this.log('INFO', message);
    }

    error(message) {
        this.log('ERROR', message, true);
    }

    verbose(message) {
        if (this.config.verbose) {
            this.log('VERBOSE', message);
        } else {
            this.writeToFile(this.formatMessage('VERBOSE', message));
        }
    }

    summary(message) {
        this.log('SUMMARY', message, true);
    }
}

module.exports = Logger;

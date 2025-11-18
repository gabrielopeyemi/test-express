import { createLogger, format, transports } from 'winston';
import moment from 'moment';
import fs from 'fs';
import path from 'path';

// Ensure log directory exists
const logDir = `./logs/${moment().format('DD-MMM-YYYY')}`;
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logger = createLogger({
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  defaultMeta: { service: 'api' }
});

// Manually add transports to avoid TS issues
logger.add(new transports.File({ filename: `${logDir}/Activity-${moment().format('hha')}-error.log` }));
logger.add(new transports.File({ filename: `${logDir}/Activity-${moment().format('hha')}-info.log` }));
logger.add(new transports.Console());

export { logger };

const { createLogger, format, transports } = require('winston')

const isProd = process.env.NODE_ENV === 'production'

const consoleFormat = isProd
  ? format.combine(format.timestamp(), format.errors({ stack: true }), format.json())
  : format.combine(
      format.colorize(),
      format.timestamp({ format: 'HH:mm:ss' }),
      format.printf(({ timestamp, level, message, stack, ...meta }) => {
        const base = `${timestamp} [${level}] ${message}`
        const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : ''
        return stack ? `${base}\n${stack}${extra}` : `${base}${extra}`
      }),
    )

const logger = createLogger({
  level: isProd ? 'info' : 'debug',
  format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),
  transports: [
    new transports.Console({
      level: isProd ? 'info' : 'debug',
      format: consoleFormat,
    }),
    ...(isProd
      ? [
          new transports.File({ filename: 'logs/error.log', level: 'error' }),
          new transports.File({ filename: 'logs/combined.log' }),
        ]
      : []),
  ],
})

module.exports = logger

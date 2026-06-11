import { createLogger, format, level, transports } from 'winston';
import { DailyRotateFile } from 'winston-daily-rotate-file';


class MyLogger {
  constructor() {
    const formatPrint = format.printf(
      ({ level, message, context, requestId, timestamp, metadata }) => {
        return `${timestamp}::${level}::${context}::${requestId}::${message}::${JSON.stringify(metadata)}`;
      }
    );

    this.logger = createLogger({
      format: format.combine(
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        formatPrint
      ),

      transports: [
        new transports.Console(),
        new transports.DailyRotateFile({
          dirname: 'src/logs',
          filename: 'application-%DATE%.info.log',
          datePattern: 'YYYY-MM-DD-HH-mm',   // 20, 21 YYYY-MM-DD-HH-mm
          zippedArchive: true,// true: backup log zipped archive
          maxSize: '1m',    // dung luong file log
          maxFiles: '14d',   // neu dat thi se xoa log trong vong 14 ngay
          format: format.combine(
            format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            formatPrint
          ),
          level: 'info'
        }),
        new transports.DailyRotateFile({
          dirname: 'src/logs',
          filename: 'application-%DATE%.error.log',
          datePattern: 'YYYY-MM-DD-HH-mm',   // 20, 21 YYYY-MM-DD-HH-mm
          zippedArchive: true,// true: backup log zipped archive
          maxSize: '1m',    // dung luong file log
          maxFiles: '14d',   // neu dat thi se xoa log trong vong 14 ngay
          format: format.combine(
            format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            formatPrint
          ),
          level: 'error'
        })
      ]
    });
  }

  log(message, params){

    const logObject = Object.assign({
      message
    }, params);

    this.logger.info(logObject);
  }

  error(message, params){

    const logObject = Object.assign({
      message
    }, params);

    this.logger.error(logObject);
  }
}

export default new MyLogger();
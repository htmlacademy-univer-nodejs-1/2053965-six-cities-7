import {fileURLToPath} from 'node:url';
import {injectable} from 'inversify';
import {pino} from 'pino';
import type {Logger as PinoLogger} from 'pino';
import type {Logger as LoggerInterface} from './logger.interface.js';

const LOG_FILE_PATH = fileURLToPath(new URL('../../../../logs/six-cities.log', import.meta.url));

@injectable()
export class LoggerService implements LoggerInterface {
  private readonly logger: PinoLogger;

  constructor() {
    const file = pino.destination({dest: LOG_FILE_PATH, mkdir: true, sync: true});
    this.logger = pino({}, pino.multistream([
      {stream: process.stdout},
      {stream: file},
    ]));
  }

  public info(message: string, ...args: unknown[]): void {
    this.logger.info(message, ...args);
  }

  public error(message: string, error?: Error, ...args: unknown[]): void {
    if (error) {
      this.logger.error(error, message, ...args);
      return;
    }
    this.logger.error(message, ...args);
  }

  public warn(message: string, ...args: unknown[]): void {
    this.logger.warn(message, ...args);
  }

  public debug(message: string, ...args: unknown[]): void {
    this.logger.debug(message, ...args);
  }
}

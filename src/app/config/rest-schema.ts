import {config} from 'dotenv';
import convict from 'convict';
import validators from 'convict-format-with-validator';

config();

convict.addFormats(validators);

export type RestSchema = {
  uploadDirectory: string;
  port: number;
  dbHost: string;
  salt: string;
  jwtSecret: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPassword: string;
};

export const configSchema = convict<RestSchema>({
  uploadDirectory: {
    doc: 'Директория для пользовательских файлов',
    format: (value: unknown) => {
      if (typeof value !== 'string' || !value.trim()) {
        throw new Error('Укажите директорию в UPLOAD_DIRECTORY');
      }
    },
    default: '',
    env: 'UPLOAD_DIRECTORY',
  },
  port: {
    doc: 'Порт приложения',
    format: 'port',
    default: 3000,
    env: 'PORT',
  },
  dbHost: {
    doc: 'IP-адрес базы данных',
    format: 'ipaddress',
    default: '127.0.0.1',
    env: 'DB_HOST',
  },
  salt: {
    doc: 'Соль для хеширования',
    format: String,
    default: '',
    env: 'SALT',
  },
  jwtSecret: {
    doc: 'Ключ подписи JWT',
    sensitive: true,
    format: (value: unknown) => {
      if (typeof value !== 'string' || Buffer.byteLength(value.trim()) < 32) {
        throw new Error('Укажите JWT_SECRET длиной не менее 32 байт');
      }
    },
    default: '',
    env: 'JWT_SECRET',
  },
  dbPort: {
    doc: 'Порт базы данных',
    format: 'port',
    default: 27017,
    env: 'DB_PORT',
  },
  dbName: {
    doc: 'Имя базы данных',
    format: String,
    default: 'six-cities',
    env: 'DB_NAME',
  },
  dbUser: {
    doc: 'Имя пользователя базы данных',
    format: String,
    default: 'admin',
    env: 'DB_USER',
  },
  dbPassword: {
    doc: 'Пароль для подключения к базе данных',
    format: String,
    default: '',
    env: 'DB_PASSWORD',
  },
});

configSchema.validate({allowed: 'strict'});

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

const schema = {
  uploadDirectory: {
    doc: 'Директория для пользовательских файлов',
    format: String,
    default: null,
    env: 'UPLOAD_DIRECTORY',
  },
  port: {
    doc: 'Порт приложения',
    format: 'port',
    default: null,
    env: 'PORT',
  },
  dbHost: {
    doc: 'IP-адрес базы данных',
    format: 'ipaddress',
    default: null,
    env: 'DB_HOST',
  },
  salt: {
    doc: 'Соль для хеширования',
    sensitive: true,
    format: String,
    default: null,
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
    default: null,
    env: 'JWT_SECRET',
  },
  dbPort: {
    doc: 'Порт базы данных',
    format: 'port',
    default: null,
    env: 'DB_PORT',
  },
  dbName: {
    doc: 'Имя базы данных',
    format: String,
    default: null,
    env: 'DB_NAME',
  },
  dbUser: {
    doc: 'Имя пользователя базы данных',
    format: String,
    default: null,
    env: 'DB_USER',
  },
  dbPassword: {
    doc: 'Пароль для подключения к базе данных',
    sensitive: true,
    format: String,
    default: null,
    env: 'DB_PASSWORD',
  },
} satisfies convict.Schema<RestSchema>;

const missingVariables = Object.values(schema)
  .map(({env}) => env)
  .filter((name) => !process.env[name]?.trim());

if (missingVariables.length) {
  throw new Error(`Укажите обязательные переменные окружения: ${missingVariables.join(', ')}`);
}

export const configSchema = convict<RestSchema>(schema);
configSchema.validate({allowed: 'strict'});

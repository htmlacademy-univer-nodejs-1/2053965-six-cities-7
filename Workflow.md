# Workflow

## Запуск проекта

1. Установите Node.js 24 LTS с npm. Для локальной MongoDB потребуется Docker Compose.
2. Установите зависимости в корне проекта командой `npm ci`.
3. Скопируйте `.env.example` в `.env` командой `cp .env.example .env`. В примере заданы параметры локального запуска с Docker Compose. Для своего окружения заполните `.env` соответствующими значениями.
4. Запустите MongoDB командой `docker compose up -d db`. Если используете уже запущенную MongoDB, укажите её параметры подключения в `.env`. Сервис аутентифицируется в базе `admin` и работает с базой `DB_NAME`.
5. Выполните `npm start`. При настройках из примера API доступен по адресу `http://localhost:3000`. Откройте `http://localhost:3000/offers`, чтобы проверить доступность сервиса.

Маршруты и ответы описаны в [OpenAPI](specification/specification.yml). Запросы для ручной проверки есть в [requests.http](requests.http). В закрытых маршрутах передавайте токен из `POST /users/login` в заголовке `Authorization: Bearer <token>`.

## Переменные окружения

Сервис требует все перечисленные переменные и проверяет их до подключения к MongoDB. При отсутствии переменных или пустых значениях запуск завершается с ошибкой.

- `PORT=3000` — порт HTTP-сервера
- `UPLOAD_DIRECTORY=./uploads` — директория для загруженных аватаров. Относительный путь отсчитывается от рабочей директории процесса. При запуске сервис создаёт директорию и раздаёт файлы по адресу `/uploads/<имя файла>`
- `DB_HOST=127.0.0.1` — IP-адрес MongoDB
- `DB_PORT=27017` — порт MongoDB
- `DB_NAME=six-cities` — имя базы данных приложения
- `DB_USER=admin` — пользователь MongoDB из локального Docker Compose
- `DB_PASSWORD=test` — пароль пользователя MongoDB из локального Docker Compose
- `SALT=example-secret-key` — соль для хеширования паролей. Используйте одно значение для REST API и импорта пользователей через CLI
- `JWT_SECRET=six-cities-local-development-secret` — ключ подписи JWT длиной от 32 байт. Для своего окружения сгенерируйте ключ командой `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`

## Сценарии

| Команда | Назначение |
| --- | --- |
| `npm start` | Собирает проект и запускает REST API|
| `npm run start:pretty` | Собирает проект и запускает REST API с форматированием логов через `pino-pretty`|
| `npm run cli` | Собирает проект и запускает CLI. Без аргументов выводит справку|
| `npm run build` | Очищает `dist` и компилирует TypeScript|
| `npm run lint` | Проверяет файлы TypeScript в `src` через ESLint|
| `npm run compile` | Компилирует TypeScript по `tsconfig.json`|
| `npm run clean` | Удаляет каталог `dist`|
| `npm run ts -- <аргументы>` | Передаёт аргументы утилите `ts-node`|
| `npm run mock-server` | Запускает JSON Server на `http://localhost:3123` с данными из `mocks/mock-server-data.json`|

## CLI

- `npm run cli -- --help` — выводит справку
- `npm run cli -- --version` — выводит версию из `package.json`
- `npm run cli -- --generate <n> <filepath> <url>` — создаёт TSV с `n` предложениями на основе данных по указанному URL
- `npm run cli -- --import <filepath>` — импортирует предложения и их авторов из TSV в MongoDB

Для генерации запустите `npm run mock-server` в отдельном терминале. Для импорта запустите MongoDB и задайте `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` и `SALT` в окружении или `.env`.

```bash
npm run cli -- --generate 10 ./generated/offers.tsv http://localhost:3123
npm run cli -- --import ./generated/offers.tsv
```

CLI записывает и читает TSV построчно. Генератор записывает шесть ссылок на фотографии для каждого предложения, а импорт сохраняет рейтинг из TSV.

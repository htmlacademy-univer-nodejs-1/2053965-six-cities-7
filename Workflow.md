# Workflow

## Запуск проекта

1. Установите Node.js 24 LTS с npm. Для локальной MongoDB потребуется Docker Compose.
2. Установите зависимости в корне проекта командой `npm ci`.
3. Скопируйте `.env.example` в `.env` командой `cp .env.example .env` и заполните пустые поля. Для новой локальной базы задайте имя пользователя и сгенерируйте пароль. Для существующей базы используйте её текущие реквизиты.
4. Запустите MongoDB командой `docker compose up -d db`. Если используете уже запущенную MongoDB, укажите её параметры подключения в `.env`. Сервис аутентифицируется в базе `admin` и работает с базой `DB_NAME`.
5. Выполните `npm start`. При настройках из примера API доступен по адресу `http://localhost:3000`. Откройте `http://localhost:3000/offers`, чтобы проверить доступность сервиса.

Docker инициализирует пользователя MongoDB из `DB_USER` и `DB_PASSWORD` при первом запуске с пустым томом. Для Mongo Express запустите `docker compose up -d` и войдите на `http://localhost:8081` с реквизитами `DB_UI_USER` и `DB_UI_PASSWORD`.

REST API и импорт TSV дописывают JSON-логи в `logs/six-cities.log` и выводят их в терминал. Папка `logs/` создаётся автоматически и игнорируется Git.

Маршруты и ответы описаны в [OpenAPI](specification/specification.yml). В закрытых маршрутах передавайте токен из `POST /users/login` в заголовке `Authorization: Bearer <token>`.

## Переменные окружения

REST API проверяет параметры ниже до подключения к MongoDB. При отсутствии переменных или пустых значениях запуск завершается с ошибкой.

- `PORT=3000` — порт HTTP-сервера
- `UPLOAD_DIRECTORY=./uploads` — директория для загруженных аватаров. Относительный путь отсчитывается от рабочей директории процесса. При запуске сервис создаёт директорию и раздаёт файлы по адресу `/uploads/<имя файла>`
- `DB_HOST=127.0.0.1` — IP-адрес MongoDB
- `DB_PORT=27017` — порт MongoDB
- `DB_NAME=six-cities` — имя базы данных приложения
- `DB_USER` и `DB_PASSWORD` — реквизиты MongoDB, которые также читает Docker Compose
- `SALT` — соль для хеширования паролей. Используйте одно значение для REST API и импорта пользователей через CLI
- `JWT_SECRET` — ключ подписи JWT длиной от 32 байт. Для генерации используйте команду из `.env.example`

Для конфигурации Compose также задайте `DB_UI_USER` и `DB_UI_PASSWORD`. Mongo Express по умолчанию собирает строку подключения из `DB_USER` и `DB_PASSWORD`. Если реквизиты содержат символы, требующие кодирования в URI, задайте `DB_UI_MONGODB_URL` со строкой вида `mongodb://<пользователь>:<пароль>@db:27017/?authSource=admin` и закодируйте логин и пароль.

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

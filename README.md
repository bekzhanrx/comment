# CRM API - Модуль "Комментарии к задачам"

REST API модуль для CRM-системы, реализующий управление пользователями, задачами и комментариями к задачам.

## Технологии

- **NestJS** - фреймворк для создания серверных приложений на Node.js
- **TypeScript** - типизированный JavaScript
- **TypeORM** - ORM для работы с базами данных
- **PostgreSQL** - реляционная база данных
- **JWT** - аутентификация с использованием токенов (access + refresh)
- **Swagger** - автоматическая документация API
- **Docker** - контейнеризация базы данных

## Архитектура проекта

```
src/
├── auth/                    # Модуль авторизации
│   ├── decorators/          # Декораторы (CurrentUser, Roles)
│   ├── dto/                 # DTO для авторизации
│   ├── guards/              # Guards (JwtAuthGuard, RolesGuard)
│   ├── strategies/          # Passport JWT стратегия
│   ├── auth.controller.ts   # Контроллер авторизации
│   ├── auth.module.ts       # Модуль
│   └── auth.service.ts      # Сервис авторизации
├── users/                   # Модуль пользователей
│   ├── dto/                 # DTO пользователей
│   ├── user.entity.ts       # Сущность User
│   ├── users.controller.ts  # CRUD контроллер
│   ├── users.module.ts      # Модуль
│   └── users.service.ts     # Сервис пользователей
├── tasks/                   # Модуль задач
│   ├── dto/                 # DTO задач
│   ├── task.entity.ts       # Сущность Task
│   ├── tasks.controller.ts  # CRUD контроллер
│   ├── tasks.module.ts      # Модуль
│   └── tasks.service.ts     # Сервис задач
├── comments/                # Модуль комментариев
│   ├── dto/                 # DTO комментариев
│   ├── comment.entity.ts    # Сущность Comment
│   ├── comments.controller.ts # CRUD контроллер
│   ├── comments.module.ts   # Модуль
│   └── comments.service.ts  # Сервис комментариев
├── app.module.ts            # Главный модуль
└── main.ts                  # Точка входа
```

## Быстрый старт

### 1. Установка зависимостей

```bash
cd crm-api
npm install
```

### 2. Запуск PostgreSQL через Docker

```bash
docker-compose up -d
```

Это создаст контейнер с PostgreSQL:
- **Host**: localhost
- **Port**: 5432
- **User**: postgres
- **Password**: postgres
- **Database**: crm_db

### 3. Настройка переменных окружения

Файл `.env` уже настроен. При необходимости измените параметры:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=crm_db

JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m

JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d
```

**Важно**: В продакшене обязательно замените JWT_SECRET и JWT_REFRESH_SECRET на уникальные значения!

Генерация безопасного ключа:
```bash
openssl rand -base64 64
```

### 4. Запуск приложения

```bash
# Режим разработки (с hot-reload)
npm run start:dev

# Продакшен режим
npm run build
npm run start:prod
```

### 5. Документация API (Swagger)

После запуска откройте в браузере:
```
http://localhost:3000/api/docs
```

## API Эндпоинты

### Авторизация (`/auth`)

| Метод | Эндпоинт | Описание |
|-------|----------|----------|
| POST | `/auth/register` | Регистрация нового пользователя |
| POST | `/auth/login` | Авторизация (получение токенов) |
| POST | `/auth/refresh` | Обновление токенов по refresh token |
| POST | `/auth/validate` | Валидация access token |

### Пользователи (`/users`)

| Метод | Эндпоинт | Описание | Авторизация |
|-------|----------|----------|-------------|
| POST | `/users` | Создать пользователя | - |
| GET | `/users` | Получить всех пользователей | JWT |
| GET | `/users/:id` | Получить пользователя по ID | JWT |
| PATCH | `/users/:id` | Редактировать пользователя | JWT |
| DELETE | `/users/:id` | Удалить пользователя | JWT |

### Задачи (`/tasks`)

| Метод | Эндпоинт | Описание | Авторизация |
|-------|----------|----------|-------------|
| POST | `/tasks` | Создать задачу | JWT (только роль `user`) |
| GET | `/tasks` | Получить все задачи | JWT |
| GET | `/tasks/:id` | Получить задачу по ID | JWT |
| PATCH | `/tasks/:id` | Редактировать задачу | JWT (только владелец) |
| DELETE | `/tasks/:id` | Удалить задачу | JWT (только владелец) |

### Комментарии (`/comments`)

| Метод | Эндпоинт | Описание | Авторизация |
|-------|----------|----------|-------------|
| POST | `/comments` | Создать комментарий | JWT (только роль `author`) |
| GET | `/comments?task_id=xxx` | Список комментариев к задаче | JWT |
| GET | `/comments/:id` | Получить комментарий по ID | JWT |
| PATCH | `/comments/:id` | Редактировать комментарий | JWT (только автор комментария) |
| DELETE | `/comments/:id` | Удалить комментарий | JWT (только автор комментария) |

## Роли пользователей

| Роль | Права |
|------|-------|
| `user` | Может создавать задачи |
| `author` | Может создавать комментарии к задачам |

При регистрации по умолчанию назначается роль `user`. Для создания комментариев необходимо изменить роль на `author`.

## Бизнес-правила

1. **Задачи**: Только пользователь с ролью `user` может создавать задачи
2. **Комментарии**: Только пользователь с ролью `author` может создавать комментарии
3. **Редактирование/удаление комментариев**: Только автор комментария может его редактировать или удалять
4. **Связь Task ↔ Comments**: У каждой задачи может быть несколько комментариев, каждый комментарий привязан только к одной задаче (OneToMany)
5. **Сортировка**: Задачи и комментарии возвращаются отсортированными по дате (новые первыми)
6. **Валидация**: Текст комментария и описание задачи обязательны (1-1000 символов)

## Примеры использования API

### Регистрация пользователя

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

Ответ:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  }
}
```

### Создание задачи (роль user)

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"description": "Разработать модуль авторизации"}'
```

### Создание комментария (роль author)

```bash
curl -X POST http://localhost:3000/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"taskId": "TASK_UUID", "text": "Нужно использовать JWT токены"}'
```

### Получение комментариев к задаче

```bash
curl -X GET "http://localhost:3000/comments?task_id=TASK_UUID" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Обновление токенов

```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "YOUR_REFRESH_TOKEN"}'
```

## Сущности базы данных

### Users

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Уникальный идентификатор |
| email | string | Email пользователя (уникальный) |
| password | string | Хешированный пароль (bcrypt) |
| role | enum | Роль (`author` / `user`) |
| task_id | UUID | ID задачи (опционально) |
| created_at | timestamp | Дата создания |
| updated_at | timestamp | Дата обновления |

### Tasks

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Уникальный идентификатор |
| user_id | UUID | ID владельца задачи (FK → users) |
| description | string | Описание задачи (1-1000 символов) |
| created_at | timestamp | Дата создания |
| updated_at | timestamp | Дата обновления |

### Comments

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Уникальный идентификатор |
| task_id | UUID | ID задачи (FK → tasks) |
| user_id | UUID | ID автора комментария (FK → users) |
| text | string | Текст комментария (1-1000 символов) |
| created_at | timestamp | Дата создания |
| updated_at | timestamp | Дата обновления |

## Связи между сущностями

```
Users (1) ←→ (N) Tasks      # Пользователь может иметь много задач
Tasks (1) ←→ (N) Comments   # Задача может иметь много комментариев
Users (1) ←→ (N) Comments   # Пользователь может иметь много комментариев
```

## Скрипты

```bash
npm run start:dev    # Запуск в режиме разработки
npm run start:prod   # Запуск в продакшен режиме
npm run build        # Сборка проекта
npm run lint         # Проверка кода линтером
npm run test         # Запуск тестов
```

## Docker команды

```bash
# Запуск PostgreSQL
docker-compose up -d

# Остановка
docker-compose down

# Остановка с удалением данных
docker-compose down -v
```

# Лабораторна робота 5

Розширив бойлерплейт з лабораторної 4 ([typeorm-express-typescript](https://github.com/mkosir/typeorm-express-typescript)) сутностями з моєї курсової з проєктування баз даних "Фріланс-біржа". Переніс ядро схеми, без якого біржа не працює: профілі, навички, завдання, заявки на завдання і відгуки, разом зі зв'язувальними таблицями це 7 таблиць. Акаунти, фінансові запити, модерацію, чати, освіту, портфоліо й верифікацію не переносив: для навчального API вони тільки повторюють той самий CRUD. Для кожної сутності є повний CRUD, а GET-запити повертають пов'язані дані через join.

Таблиці, типи, довжини полів, обмеження і каскади такі самі, як у `000001_initial_schema.sql` курсової: ENUM-типи PostgreSQL, ключі UUIDv7 через `uuidv7()` з PostgreSQL 18, натуральні ключі (`user_login`, `name`) і складений ключ. У курсовій профіль посилається на користувача біржі через `user_login`. Таблицю користувачів біржі не переносив, бо `users` у бойлерплейті вже зайнята авторизацією (вхід і JWT), тому `user_login` лишився логіном профілю і його первинним ключем.

Працював з Node.js 24, PostgreSQL 18.3 на моєму сервері і Postman 12.

Запуск

```bash
git clone -c core.autocrlf=false https://github.com/INotSleep/freelance-exchange-api.git
cd freelance-exchange-api
npm install
cp .env.example .env
```

У `.env` треба вказати свою базу PostgreSQL 18 (`PG_HOST`, `PG_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`). Далі міграції, сіди і запуск:

```bash
npm run migration:run:dev
npm run seed:run:dev
npm run dev
```

API слухає `http://localhost:4000/v1`. Можна запустити і в Docker з тим самим `.env`: `npm run docker:remote`.

Сутності та зв'язки

```mermaid
erDiagram
    profiles ||--o{ profiles_skills : "profile_login"
    skills ||--o{ profiles_skills : "skill_name"
    profiles ||--o{ tasks : "customer_profile_login"
    tasks ||--o{ task_skills : "task_id"
    skills ||--o{ task_skills : "skill_name"
    tasks ||--o{ task_bids : "task_id"
    profiles ||--o{ task_bids : "executor_profile_login"
    tasks ||--o{ reviews : "task_id"
    profiles ||--o{ reviews : "author / recipient_profile_login"
```

Сутності лежать у `src/orm/entities/freelance`, ENUM-типи в `types.ts`. Види зв'язків:

| Зв'язок                     | Де                                                              | Як зроблено в TypeORM                                               |
| --------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------- |
| Один до багатьох            | профіль → завдання, заявки, відгуки; завдання → заявки, відгуки | `@ManyToOne` з `onDelete` / `onUpdate` + `@OneToMany` з іншого боку |
| Багато до багатьох          | профілі ↔ навички, завдання ↔ навички                           | `@ManyToMany` + `@JoinTable` (`profiles_skills`, `task_skills`)     |
| Складений ключ              | `TaskBid` (`task_id`, `executor_profile_login`)                 | два `@PrimaryColumn`                                                |
| Дві посилки на одну таблицю | `Review` (автор і отримувач)                                    | два `@ManyToOne` до `Profile`                                       |

Міграції

Міграцію згенерував командою `npm run migration:generate -- CreateFreelanceSchema` і прочитав перед запуском. Знайшов одне розходження з курсовою: зовнішні ключі `skill_name` у зв'язувальних таблицях вийшли без каскадів. Виправив опціями `onDelete` / `onUpdate` з боку `Skill` і перегенерував.

Перевірив `down()` через `npm run migration:revert`: база повернулася до трьох таблиць з лабораторної 4 без жодного ENUM-типу. Після повторного запуску в базі 7 нових таблиць і 4 ENUM-типи, а `migration:generate` відповідає `No changes in database schema were found`, тобто сутності і база збігаються.

У pgAdmin таблиця `migrations` показує обидві нові міграції поруч з міграціями бойлерплейта: `CreateFreelanceSchema` і сід `SeedFreelanceData`.

![Таблиця migrations у pgAdmin](docs/report/10-pgadmin-migrations.jpg)

Сіди

Дані взяв з курсової (`000002_initial_data.sql`, `000003_task_skills.sql`, `000004_lab3_demo_data.sql`) і поклав у `src/orm/seeds/sql`. Прибрав `BEGIN` / `COMMIT`, бо TypeORM сам виконує міграцію в транзакції, і вставки в таблиці, яких тут немає. Сід-міграція `SeedFreelanceData` виконує ці файли по черзі. Виходить 14 профілів, 14 навичок, 14 завдань, 21 заявка, 14 відгуків і 61 зв'язок навичок з профілями та завданнями.

API

Для кожного ресурсу є п'ять ендпоінтів. Читання відкрите, зміни потребують заголовка `Authorization: Bearer ...` з `/v1/auth/login` бойлерплейта.

| Метод  | Шлях                  | Що робить                             |
| ------ | --------------------- | ------------------------------------- |
| GET    | `/v1/{ресурс}`        | список з основними пов'язаними даними |
| GET    | `/v1/{ресурс}/{ключ}` | один запис з усіма пов'язаними даними |
| POST   | `/v1/{ресурс}`        | створення, 201                        |
| PATCH  | `/v1/{ресурс}/{ключ}` | оновлення переданих полів             |
| DELETE | `/v1/{ресурс}/{ключ}` | видалення                             |

| Ресурс      | Ключ                          | Вкладені дані в `GET /{ключ}`                                            |
| ----------- | ----------------------------- | ------------------------------------------------------------------------ |
| `profiles`  | `login`                       | skills, tasks, bids з task, receivedReviews з authorProfile              |
| `skills`    | `name`                        | profiles, tasks                                                          |
| `tasks`     | `id`                          | customerProfile, skills, bids з executorProfile, reviews з authorProfile |
| `task-bids` | `taskId/executorProfileLogin` | task з customerProfile, executorProfile                                  |
| `reviews`   | `id`                          | task, authorProfile, recipientProfile                                    |

Навички профілю і завдання задаються масивом назв у POST і PATCH, наприклад `"skills": ["PostgreSQL", "Docker"]`. PATCH з новим масивом замінює набір навичок.

Код зроблений у стилі бойлерплейта: для ресурсу є тека в `src/controllers` з файлами `list`, `show`, `create`, `edit`, `destroy` і файл маршрутів у `src/routes/v1`. Контролери поки самі працюють з репозиторієм, сервісний шар і DTO будуть у лабораторній 6. Дві спільні функції:

- `pickFields` бере з тіла запиту тільки дозволені поля, щоб через POST не можна було підставити, наприклад, `id` чи `createdAt`;
- `toCustomError` перетворює помилки PostgreSQL на зрозумілі відповіді: неіснуючий зовнішній ключ 400, дублікат 409, неправильний UUID, ENUM чи дата 400, відсутнє обов'язкове поле 400. Відсутній запис дає 404.

Тестування

Колекцію Postman зберіг у `postman/freelance-exchange-api.postman_collection.json`, у ній 33 запити. Login зберігає токен, кожна тека містить List, Show, Create і Edit для свого ресурсу, Create запам'ятовує id нового запису, далі йдуть join-запити по створених даних, приклади помилок і тека Cleanup, яка видаляє все створене. Кожен запит перевіряє очікуваний статус. Прогнав колекцію через newman: 33 запити, 33 перевірки, 0 помилок, сіди після прогону ті самі.

Нижче запити з Postman. Список завдань: у кожного завдання вкладені профіль замовника і навички.

![GET /v1/tasks](docs/report/01-tasks-list.png)

Одне завдання з замовником, навичками і заявками, у кожної заявки профіль виконавця.

![GET /v1/tasks/:id](docs/report/02-task-with-relations.png)

Кінець тієї ж відповіді: відгуки з профілем автора.

![Відгуки завдання](docs/report/03-task-reviews.png)

Створення завдання з навичками. `id` генерує база (UUIDv7), у відповіді одразу вкладені замовник і навички.

![POST /v1/tasks](docs/report/06-create-task.png)

Оновлення статусу, бюджету і навичок.

![PATCH /v1/tasks/:id](docs/report/07-update-task.png)

Видалення.

![DELETE /v1/tasks/:id](docs/report/08-delete-task.png)

Завдання з неіснуючим замовником повертає 400 з поясненням, якого ключа немає. Відповідь поки містить `errorRaw` із SQL-запитом, це виправлю через DTO в лабораторній 6.

![POST /v1/tasks з неіснуючим профілем](docs/report/09-error-unknown-customer.png)

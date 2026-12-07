# Лабораторна робота 5

Лабораторна робота 6 (сервісний шар, валідація, DTO) описана [нижче](#лабораторна-робота-6).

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

Для кожного ресурсу є п'ять ендпоінтів. Усі вони, і читання, і зміни, потребують заголовка `Authorization: Bearer ...` з `/v1/auth/login` бойлерплейта: без заголовка API відповідає 400, з недійсним чи простроченим токеном 401. Без токена відкриті тільки `/v1/auth/login` і `/v1/auth/register`. Спочатку читання було відкрите, GET закрив пізніше, у лабораторній 8–9, коли робив до API клієнт.

| Метод  | Шлях                  | Що робить                             |
| ------ | --------------------- | ------------------------------------- |
| GET    | `/v1/{ресурс}`        | список з основними пов'язаними даними |
| GET    | `/v1/{ресурс}/{ключ}` | один запис з усіма пов'язаними даними |
| POST   | `/v1/{ресурс}`        | створення, 201                        |
| PATCH  | `/v1/{ресурс}/{ключ}` | оновлення переданих полів             |
| DELETE | `/v1/{ресурс}/{ключ}` | видалення                             |

| Ресурс      | Ключ                          | Вкладені дані в `GET /{ключ}` (поля DTO)                     |
| ----------- | ----------------------------- | ------------------------------------------------------------ |
| `profiles`  | `login`                       | skills (назви), tasks, bids з task, receivedReviews з author |
| `skills`    | `name`                        | profiles, tasks                                              |
| `tasks`     | `id`                          | customer, skills (назви), bids з executor, reviews з author  |
| `task-bids` | `taskId/executorProfileLogin` | task з customer, executor                                    |
| `reviews`   | `id`                          | task, author, recipient                                      |

Навички профілю і завдання задаються масивом назв у POST і PATCH, наприклад `"skills": ["PostgreSQL", "Docker"]`. PATCH з новим масивом замінює набір навичок.

Код зроблений у стилі бойлерплейта: для ресурсу є тека в `src/controllers` з файлами `list`, `show`, `create`, `edit`, `destroy` і файл маршрутів у `src/routes/v1`. У лабораторній 5 контролери самі працювали з репозиторієм. У лабораторній 6 цю логіку винесено в сервіси, а відповіді в DTO, див. [нижче](#лабораторна-робота-6). Дві спільні функції:

- `pickFields` бере з тіла запиту тільки дозволені поля, щоб через POST не можна було підставити, наприклад, `id` чи `createdAt`;
- `toCustomError` перетворює помилки PostgreSQL на зрозумілі відповіді: неіснуючий зовнішній ключ 400, дублікат 409, неправильний UUID, ENUM чи дата 400, відсутнє обов'язкове поле 400. Відсутній запис дає 404.

Тестування

Колекцію Postman зберіг у `postman/freelance-exchange-api.postman_collection.json`, у ній 39 запитів. Login зберігає токен, кожна тека містить List, Show, Create і Edit для свого ресурсу, Create запам'ятовує id нового запису, далі йдуть join-запити по створених даних, приклади помилок і тека Cleanup, яка видаляє все створене. Кожен запит перевіряє очікуваний статус. Прогнав колекцію через newman: 39 запитів, 39 перевірок, 0 помилок, сіди після прогону ті самі. Запити на валідацію і бізнес-правила додані в лабораторній 6.

Нижче запити з Postman, зняті в лабораторній 5, тобто ще до DTO: у відповідях повні сутності. Список завдань: у кожного завдання вкладені профіль замовника і навички.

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

# Лабораторна робота 6

Провів рефакторинг за принципом розділення відповідальності. У лабораторній 5 контролер робив усе одразу: розбирав запит, працював з репозиторієм і повертав сутність як є, разом з внутрішніми полями. Вхідні дані перевіряла тільки база, тому помилки приходили пізно, а у відповідь потрапляв SQL-запит.

Тепер запит проходить шари по черзі:

```text
HTTP-запит
  → checkJwt                   (авторизація, з бойлерплейта)
  → validatorCreateTask        (middleware: перевірка тіла запиту)
  → create                     (контролер: оркестрація)
  → TaskService.create         (сервіс: бізнес-логіка)
  → Repository<Task> (TypeORM) (доступ до даних)
  → PostgreSQL
відповідь: Task → TaskResponseDTO → JSON
```

| Шар        | Де лежить                                                                           | За що відповідає                                                                                                                                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Middleware | `src/middleware/validation/{ресурс}/validatorCreate*.ts`, `validatorEdit*.ts`       | Перевіряє `req.body` до контролера: обов'язкові поля, типи, довжини з курсової, значення ENUM, формати дат, UUID і URL, діапазони, невідомі поля, зв'язані умови між полями. Якщо щось не так, повертає 400 з типом `Validation` і контролер не викликається. |
| Controller | `src/controllers/{ресурс}/list.ts`, `show.ts`, `create.ts`, `edit.ts`, `destroy.ts` | Оркестрація: бере параметри запиту, створює сервіс, викликає його метод, загортає результат у ResponseDTO і віддає відповідь. Помилки передає в `errorHandler`. Не знає про базу даних.                                                                       |
| Service    | `src/services/*Service.ts`                                                          | Бізнес-логіка однієї сутності: `findAll`, `findOne`, `create`, `update`, `delete`. Тут перевірка існування (404, 409), набори полів, які можна змінювати, і правила предметної області.                                                                       |
| Repository | `Repository<Entity>` з TypeORM всередині сервісу                                    | Доступ до даних: SQL-запити, join через `relations`, транзакції.                                                                                                                                                                                              |
| DTO        | `src/dto/*ResponseDTO.ts`, `summaries.ts`                                           | Публічна форма відповіді: які поля і під якими назвами бачить клієнт.                                                                                                                                                                                         |

Сервіси

Для кожної з 5 сутностей є свій клас-сервіс. Уся робота з репозиторієм переїхала туди з контролерів. Крім звичайного CRUD, у сервіси додав правила біржі, які не перевірити одним тілом запиту, бо потрібні дані з бази:

- заявка: замовник не може відгукнутися на власне завдання (`TaskBidService`);
- відгук: автор і отримувач мають брати участь у завданні, тобто бути замовником або виконавцем, що подав заявку; після створення змінюються тільки оцінка і текст (`ReviewService`).

Сервіс заявок цілком:

```ts
import { getRepository, Repository } from 'typeorm';

import { Task } from 'orm/entities/freelance/Task';
import { TaskBid } from 'orm/entities/freelance/TaskBid';
import { pickFields } from 'utils/pickFields';
import { CustomError } from 'utils/response/custom-error/CustomError';

const CREATE_FIELDS = ['taskId', 'executorProfileLogin', 'proposalText', 'proposedAmount', 'status', 'decidedAt'];
const EDIT_FIELDS = ['proposalText', 'proposedAmount', 'status', 'decidedAt'];
const LIST_RELATIONS = ['task', 'executorProfile'];
const RELATIONS = ['task', 'task.customerProfile', 'executorProfile'];

export class TaskBidService {
  private repository: Repository<TaskBid> = getRepository(TaskBid);

  async findAll(): Promise<TaskBid[]> {
    return this.repository.find({ relations: LIST_RELATIONS, order: { submittedAt: 'DESC' } });
  }

  async findOne(taskId: string, executorProfileLogin: string): Promise<TaskBid> {
    const taskBid = await this.repository.findOne({ where: { taskId, executorProfileLogin }, relations: RELATIONS });
    if (!taskBid) {
      throw new CustomError(404, 'General', `Task bid '${taskId}/${executorProfileLogin}' not found.`, [
        'Task bid not found.',
      ]);
    }
    return taskBid;
  }

  async create(data: Record<string, any>): Promise<TaskBid> {
    const taskBid = this.repository.create(pickFields(data, CREATE_FIELDS));

    const task = await getRepository(Task).findOne({ where: { id: taskBid.taskId } });
    if (task && task.customerProfileLogin === taskBid.executorProfileLogin) {
      throw new CustomError(400, 'General', 'Customer cannot bid on own task.', [
        `Profile '${taskBid.executorProfileLogin}' is the customer of this task.`,
      ]);
    }

    const existing = await this.repository.findOne({
      where: { taskId: taskBid.taskId, executorProfileLogin: taskBid.executorProfileLogin },
    });
    if (existing) {
      throw new CustomError(409, 'General', 'Task bid already exists.', ['Task bid already exists.']);
    }

    await this.repository.save(taskBid);
    return this.findOne(taskBid.taskId, taskBid.executorProfileLogin);
  }

  async update(taskId: string, executorProfileLogin: string, data: Record<string, any>): Promise<TaskBid> {
    const taskBid = await this.repository.findOne({ where: { taskId, executorProfileLogin } });
    if (!taskBid) {
      throw new CustomError(404, 'General', `Task bid '${taskId}/${executorProfileLogin}' not found.`, [
        'Task bid not found.',
      ]);
    }

    this.repository.merge(taskBid, pickFields(data, EDIT_FIELDS));
    await this.repository.save(taskBid);
    return this.findOne(taskId, executorProfileLogin);
  }

  async delete(taskId: string, executorProfileLogin: string): Promise<void> {
    const result = await this.repository.delete({ taskId, executorProfileLogin });
    if (!result.affected) {
      throw new CustomError(404, 'General', `Task bid '${taskId}/${executorProfileLogin}' not found.`, [
        'Task bid not found.',
      ]);
    }
  }
}
```

Контролер після рефакторингу тільки викликає сервіс і повертає DTO:

```ts
import { Request, Response, NextFunction } from 'express';

import { TaskResponseDTO } from 'dto/TaskResponseDTO';
import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const show = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    const task = await new TaskService().findOne(id);
    res.customSuccess(200, 'Task found.', new TaskResponseDTO(task));
  } catch (err) {
    return next(toCustomError(err));
  }
};
```

Валідація

Валідатори написані на функціях бібліотеки `validator` (`isEmpty`, `isLength`, `isIn`, `isDecimal`, `isFloat`, `isInt`, `isISO8601`, `isUUID`, `matches`). Щоб не повторювати ті самі перевірки в 10 файлах, загальні правила зібрав у `src/middleware/validation/rules.ts`: рядок з довжиною, логін, ENUM, сума грошей (`numeric(12, 2)`), ціле число з діапазоном, дата, дата з часом, UUID, масив навичок, невідомі поля. Валідатор ресурсу явно викликає їх для кожного поля, тому видно, що і як перевіряється. Помилки збираються в масив, і клієнт отримує всі одразу, а не по одній.

Валідатор створення завдання:

```ts
import { Request, Response, NextFunction } from 'express';

import {
  checkAmount,
  checkDate,
  checkDateTime,
  checkEnum,
  checkKnownFields,
  checkLogin,
  checkSkills,
  checkString,
} from 'middleware/validation/rules';
import { TaskStatus } from 'orm/entities/freelance/types';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = [
  'customerProfileLogin',
  'title',
  'description',
  'budget',
  'deadline',
  'status',
  'completedAt',
  'skills',
];

export const validatorCreateTask = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkLogin(errorsValidation, 'customerProfileLogin', body.customerProfileLogin, { required: true });
  checkString(errorsValidation, 'title', body.title, { required: true, max: 256 });
  checkString(errorsValidation, 'description', body.description, { required: true, max: 4096 });
  checkAmount(errorsValidation, 'budget', body.budget, { required: true });
  checkDate(errorsValidation, 'deadline', body.deadline, { required: true });
  checkEnum(errorsValidation, 'status', body.status, TaskStatus);
  checkDateTime(errorsValidation, 'completedAt', body.completedAt);
  checkSkills(errorsValidation, 'skills', body.skills);

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Create task validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};
```

Валідатори редагування (`validatorEdit*`) перевіряють ті самі правила, але без обов'язкових полів, і вимагають хоча б одне поле: порожній PATCH теж дає 400. Перехресна перевірка: автор відгуку не дорівнює отримувачу.

Підключення в маршрутах, перед контролером:

```ts
import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/tasks';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateTask, validatorEditTask } from 'middleware/validation/tasks';

const router = Router();

router.get('/', [checkJwt], list);

router.get('/:id', [checkJwt], show);

router.post('/', [checkJwt, validatorCreateTask], create);

router.patch('/:id', [checkJwt, validatorEditTask], edit);

router.delete('/:id', [checkJwt], destroy);

export default router;
```

DTO

Контролери повертають не сутності, а ResponseDTO. Що змінилося у відповідях:

- `numeric` з бази приходить рядком (`"500.00"`), DTO повертає число (`500`): `budget`, `amount`;
- приховане внутрішнє поле `updatedAt` профілю;
- поля перейменовані для клієнта: `userLogin` → `login`, `customerProfile` → `customer`, `executorProfile` → `executor`, `reviewText` → `text`;
- навички повертаються масивом назв, а вкладені профілі і завдання коротким summary замість усієї сутності;

DTO завдання:

```ts
import { Task } from 'orm/entities/freelance/Task';

import { mapMany, mapOne, toNumber } from './helpers';
import { ReviewResponseDTO } from './ReviewResponseDTO';
import { ProfileSummaryDTO } from './summaries';
import { TaskBidResponseDTO } from './TaskBidResponseDTO';

export class TaskResponseDTO {
  id: string;
  title: string;
  description: string;
  budget: number | null;
  deadline: string;
  status: string;
  customerLogin: string;
  customer?: ProfileSummaryDTO | null;
  skills?: string[];
  bids?: TaskBidResponseDTO[];
  reviews?: ReviewResponseDTO[];
  createdAt: Date;
  completedAt: Date | null;

  constructor(task: Task) {
    this.id = task.id;
    this.title = task.title;
    this.description = task.description;
    this.budget = toNumber(task.budget);
    this.deadline = task.deadline;
    this.status = task.status;
    this.customerLogin = task.customerProfileLogin;
    this.customer = mapOne(task.customerProfile, (profile) => new ProfileSummaryDTO(profile));
    this.skills = mapMany(task.skills, (skill) => skill.name);
    this.bids = mapMany(task.bids, (bid) => new TaskBidResponseDTO(bid));
    this.reviews = mapMany(task.reviews, (review) => new ReviewResponseDTO(review));
    this.createdAt = task.createdAt;
    this.completedAt = task.completedAt;
  }
}
```

Помилки

Відповіді з помилками теж стали контрольованими. `toCustomError` більше не кладе сиру помилку бази в `errorRaw`, вона йде в лог сервера, а клієнт отримує тільки повідомлення і пояснення від PostgreSQL. Невідома помилка тепер дає 500, а не 400. `errorHandler` не віддає `stack` зі шляхами до файлів на сервері. Порівняння з тією ж помилкою з лабораторної 5 (скріншот `09` вище): там був SQL-запит і стек, тепер тільки суть.

Тестування

Мій тестовий скрипт проганяє всі 5 ресурсів (список, запис, створення, зміна, видалення), помилки бази, валідацію і бізнес-правила, і перевіряє, що DTO приховують потрібні поля. У колекцію Postman додав запити на валідацію і бізнес-правила, newman проходить 39 з 39.

Запит з некоректними даними: middleware повертає 400 `Validation` з усіма помилками одразу, включно з невідомим полем `isAdmin`. До контролера і бази такий запит не доходить.

![400 від валідатора](docs/report/11-validation-error.png)

Успішний запит у структурі `TaskResponseDTO`: `budget` числом, короткий `customer`, `skills` назвами, у заявках `executor` і `amount` числом. Те саме завдання в лабораторній 5 на скріншоті `02` вище.

![GET /v1/tasks/:id у форматі DTO](docs/report/12-task-dto.png)

Помилка бази без SQL і стеку.

![Помилка зовнішнього ключа](docs/report/14-db-error-without-sql.png)

Бізнес-правило в сервісі: замовник намагається відгукнутися на власне завдання.

![Правило TaskBidService](docs/report/15-business-rule.png)

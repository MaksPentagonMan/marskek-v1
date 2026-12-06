# marskek

[![CI](https://github.com/MaksPentagonMan/marskek-v1/actions/workflows/ci.yml/badge.svg)](https://github.com/MaksPentagonMan/marskek-v1/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 24](https://img.shields.io/badge/node-24-339933?logo=node.js&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-workspace-F69220?logo=pnpm&logoColor=white)

Локальна панель для зарядної станції **Marstek Venus E Mini**: чи є світло й скільки його нема, заряд, навантаження, температура, скільки ще протягне, історія відключень.

Станція тільки **читається** через її Local API (JSON-RPC по UDP). Клієнт має білий список Get-методів і нічого в станції не змінює.

## Стек

- **backend/**: NestJS + Prisma 7 + PostgreSQL
- **frontend/**: React + Vite
- **shared/**: UDP-клієнт станції (спільний для бекенда і `probe`)
- **probe/**: скрипт розвідки: опитує станцію і зберігає відповіді в `probe/out/`

## Вимоги

- Node 24 (є `.nvmrc`; зручно через [fnm](https://github.com/Schniz/fnm))
- pnpm (вмикається через `corepack enable pnpm`, версія закріплена в `package.json`)
- Docker (для PostgreSQL)
- У застосунку Marstek увімкнено **Local API** і відомий його UDP-порт

## Запуск з нуля

```bash
cp .env.example .env          # заповнити: IP і порт станції, пароль бази
docker compose up -d          # PostgreSQL
pnpm install
pnpm probe                    # перевірити, що станція відповідає
pnpm dev                      # бекенд + фронт
```

Панель: http://localhost:5787 (порт `FRONTEND_PORT`), API: http://localhost:8787/api (порт `BACKEND_PORT`).

## Команди

| Команда       | Що робить                                |
| ------------- | ---------------------------------------- |
| `pnpm dev`    | бекенд і фронт разом, з автоперезапуском |
| `pnpm build`  | зібрати обидва                           |
| `pnpm test`   | усі тести                                |
| `pnpm lint`   | лінтер (oxlint)                          |
| `pnpm format` | відформатувати код (prettier)            |
| `pnpm probe`  | опитати станцію                          |

## Якщо станція не відповідає

- `ping <IP станції>` проходить, а `pnpm probe` дає таймаути — це відома поведінка станції: Local API іноді «замовкає». У застосунку Marstek вимкніть і знову увімкніть **Local API**.
- `ping` не проходить — станція не в мережі Wi-Fi. Закріпіть за нею IP у роутері (DHCP reservation).

## Застереження

Неофіційний проєкт, не пов'язаний з Marstek. Працює тільки на читання: клієнт має білий список Get-методів і не надсилає станції жодних команд, що змінюють налаштування. Використовуєте на власний ризик (див. [LICENSE](LICENSE)).
Це захищає і вас («не видаю себе за Marstek»), і людей («програма нічого не ламає в станції»).

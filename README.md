# NewFastPizza Admin — подключение к API

## Запуск
1. Запустите backend через Docker Compose. API Gateway должен быть доступен на `http://localhost:8080`.
2. В корне фронтенда выполните `npm install`.
3. Файл `.env.example` можно скопировать в `.env`. Для локальной разработки используется `VITE_API_URL=/api`.
4. Выполните `npm run dev` и откройте адрес Vite (обычно `http://localhost:5173`).

Vite проксирует `/api` на `http://localhost:8080`, поэтому отдельная настройка CORS в режиме разработки не требуется.

## Авторизация
Используется `POST /api/auth/login` с `{ "login": "...", "password": "..." }`.
Токены хранятся в localStorage; access token отправляется как Bearer. При 401 клиент один раз пытается обновить токены через `/api/auth/refresh`. Для аккаунтов не с ролью `ADMIN` вход запрещён.

## Подключённые административные API
- `GET /api/auth/me`
- `GET /api/admin/driver-applications?page=0&size=100`
- `POST /api/admin/driver-applications/{id}/approve`
- `POST /api/admin/driver-applications/{id}/reject`
- `GET /api/admin/drivers?page=0&size=100`
- `POST /api/admin/drivers/{id}/block`
- `POST /api/admin/drivers/{id}/unblock`

Формат списков: `{ content, page, size, totalElements, totalPages }`.

## Ограничения текущего backend API
Серверные эндпоинты административных заказов и дашборда в предоставленном backend-архиве отсутствуют. Поэтому экран заказов и часть показателей обзора пока используют демонстрационные данные. Кнопки изменения заказа/назначения курьера не имитируют успешное сохранение и сообщают, что API пока не подключён.

Backend DTO заявок и водителей не содержит телефон, опыт, транспорт, график и число заказов. В интерфейсе в таких полях показывается `Нет данных в API`; логин отображается вместо номера телефона. Не подставляются выдуманные значения.

## Swagger
После запуска backend документация шлюза: `http://localhost:8080/swagger-ui.html`.

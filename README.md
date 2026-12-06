# NewFastPizza Admin — модульная структура

## Запуск

```bash
npm install
npm run dev
```

Сборка production:

```bash
npm run build
```

## Структура

- `src/app/App.tsx` — композиция приложения и маршрутизация между разделами.
- `src/hooks/useAdminPanel.ts` — состояние интерфейса, фильтры и действия администратора.
- `src/types/` — общие типы данных.
- `src/data/mockData.ts` — демонстрационные заявки, водители и заказы.
- `src/features/dashboard/` — главная страница.
- `src/features/applicants/` — список заявок.
- `src/features/drivers/` — список водителей.
- `src/features/orders/` — заказы и логика назначения водителей.
- `src/components/layout/` — боковая панель и верхняя панель.
- `src/components/common/` — переиспользуемые элементы и модальное окно.
- `src/styles.css` — исходные стили проекта, сохранены без изменения визуальной системы.

# Овощи — Кухонный калькулятор ТТК (PWA)

Офлайн-first PWA-приложение на Nuxt 4 + Nuxt UI + Pinia + Dexie (`IndexedDB`) + `@vite-pwa/nuxt`.

## Команды

```bash
# Установка зависимостей
npm install

# Режим разработки
npm run dev

# Unit-тесты расчётного ядра (Vitest)
npm test

# Проверка типов TypeScript
npm run typecheck

# Статическая сборка PWA (в .output/public)
npm run generate
```

## Деплой (Cloudflare Pages / GitHub Pages)

- **Build command:** `npm run generate`
- **Build output directory:** `.output/public`
- **Root directory:** `code` (если репозиторий в корне `Vegetables/`)

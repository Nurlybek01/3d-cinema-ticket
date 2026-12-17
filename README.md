# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

# 3D Cinema Ticket — Интерактивное бронирование билетов в 3D-кинозале

Веб-приложение для выбора и бронирования мест в 3D-модели кинозала на базе **React Three Fiber**. Позволяет осмотреть зал в режиме архитектурного макета, «присесть» в любое из мест для оценки угла обзора экрана с уровня глаз зрителя и оформить электронный билет.

## Реализованные фичи

- **Детализированная 3D-архитектура зала:**
  - 10 рядов амфитеатра (255 мест) на монолитном ступенчатом подиуме с выверенными проходами, боковыми лестницами и светящейся 3D-нумерацией рядов (`1`–`10`).
  - Изогнутый панорамный экран с динамическим тёплым освещением, падающим на первые ряды и VIP-ложу.
  - Выделенный 5-й **VIP-ряд** с широкими креслами увеличенного шага и стеклянным ограждением.
- **Оптимизированная 3D-геометрия (`InstancedMesh`):**
  - Эргономичные велюровые кресла со скруглёнными фасками (`RoundedBoxGeometry`), двухцветными подголовниками, подлокотниками и центральными опорами.
  - Инстансинг всех элементов кресел обеспечивает стабильные 60 FPS даже на встроенной графике.
- **Плавная кинематографичная камера (GSAP + OrbitControls):**
  - Свободный осмотр всего зала с запоминанием выбранного пользователем ракурса.
  - Плавный перелёт в режим **вида от первого лица (POV)** при клике на любое свободное место с фокусировкой взгляда точно на центр экрана.
  - Быстрая навигация по соседним местам и рядам (кнопками интерфейса или стрелками клавиатуры) без выхода из режима просмотра.
- **Интерфейс бронирования и локализация:**
  - Стеклянный UI-оверлей (glassmorphism) с выбором времени сеанса, отображением статуса мест (свободно / занято / выбрано) и цены.
  - Генерация электронного билета после подтверждения брони.
  - Полная поддержка двух языков интерфейса (**RU / EN**).

## Технологический стек и библиотеки

- **React 19** (`react` ^19.3.1, `react-dom` ^19.3.1) + **Vite** (`vite` ^8.4.3) — основа приложения и быстрая сборка.
- **Three.js** (`three` ^0.187.0) — 3D-движок, `RoundedBoxGeometry`, `CanvasTexture`, `InstancedMesh`.
- **@react-three/fiber** (`@react-three/fiber` ^9.8.2) — декларативный рендеринг Three.js-сцены в React.
- **@react-three/drei** (`@react-three/drei` ^10.7.9) — вспомогательные компоненты сцены и контроллеры камеры (`OrbitControls`).
- **GSAP** (`gsap` ^3.15.1) — плавные анимации перелётов камеры между обзором зала и креслом зрителя.
- **Tailwind CSS** (`tailwindcss` ^4.3.5, `@tailwindcss/vite` ^4.3.5) — стилизованный интерфейс поверх 3D-канваса.
- **Lucide React** (`lucide-react` ^1.93.0) — иконки пользовательского интерфейса.

## Инструкция по развёртыванию

### Требования

- **Node.js** версии `18+` (рекомендуется `20+`)
- **npm**

### Локальный запуск

1. Клонируйте репозиторий:
   ```bash
   git clone git@github.com:Nurlybek01/3d-cinema-ticket.git
   cd 3d-cinema-ticket
   ```

2. Установите зависимости:
   ```bash
   npm install
   ```

3. Запустите сервер для разработки:
   ```bash
   npm run dev
   ```

4. Откройте в браузере адрес, указанный в терминале (по умолчанию `http://localhost:5173`).

### Сборка для продакшена

```bash
npm run build
```

Готовые статические файлы появятся в директории `dist/`. Для локального предпросмотра продакшен-сборки выполните:

```bash
npm run preview
```

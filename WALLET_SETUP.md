# Настройка подключения Tonkeeper кошелька

## Проблема с QR-кодом

Если не получается подключить кошелек через QR-код, это связано с тем, что мобильное приложение Tonkeeper не может получить доступ к `localhost:5173` с вашего компьютера.

## ✅ Решение 1: Использование публичного манифеста (РЕКОМЕНДУЕТСЯ для разработки)

Уже настроено в коде! Приложение теперь использует публичный тестовый манифест:

```
https://ton-connect.github.io/demo-dapp-with-wallet/tonconnect-manifest.json
```

Теперь QR-код должен работать!

## ✅ Решение 2: Подключение через расширение браузера (для десктопа)

Если вы работаете на компьютере, используйте расширение для браузера:

1. Установите расширение Tonkeeper:
   - **Chrome/Brave**: [Tonkeeper Extension](https://chrome.google.com/webstore/detail/tonkeeper)
2. Настройте testnet в расширении:
   - Откройте расширение
   - Зайдите в Settings
   - Включите "Testnet Mode"
3. На странице приложения нажмите "Connect Wallet" и выберите расширение

## ✅ Решение 3: Использование ngrok (для QR с локальным манифестом)

Если нужен собственный манифест для QR-кода:

### Шаг 1: Установите ngrok

```bash
# macOS
brew install ngrok

# Или скачайте с https://ngrok.com/download
```

### Шаг 2: Запустите приложение

```bash
npm run dev
```

### Шаг 3: В новом терминале запустите ngrok

```bash
ngrok http 5173
```

Вы получите публичный URL, например: `https://abc123.ngrok.io`

### Шаг 4: Обновите манифест

Откройте `public/tonconnect-manifest.json` и замените URL:

```json
{
  "url": "https://abc123.ngrok.io",
  "name": "TON Swap",
  "iconUrl": "https://abc123.ngrok.io/vite.svg",
  "termsOfUseUrl": "https://ton.org/terms",
  "privacyPolicyUrl": "https://ton.org/privacy"
}
```

### Шаг 5: Обновите .env

```env
VITE_MANIFEST_URL=https://abc123.ngrok.io/tonconnect-manifest.json
```

### Шаг 6: Обновите App.tsx

```typescript
const manifestUrl =
  import.meta.env.VITE_MANIFEST_URL ||
  'https://ton-connect.github.io/demo-dapp-with-wallet/tonconnect-manifest.json';
```

## 📱 Настройка Tonkeeper на testnet

### Для iOS/Android:

1. Откройте приложение Tonkeeper
2. Перейдите в **Settings** (⚙️)
3. Найдите раздел **Developer**
4. Включите **Testnet Mode**
5. Приложение перезапустится в режиме testnet

**Важно!** После включения testnet режима:

- Все ваши адреса станут testnet адресами
- Баланс будет показывать testnet TON (не реальные монеты)

### Получение testnet TON:

После переключения на testnet, получите тестовые токены:

1. Скопируйте ваш testnet адрес из Tonkeeper
2. Отправьте боту в Telegram: [@testgiver_ton_bot](https://t.me/testgiver_ton_bot)
3. Отправьте команду `/start`
4. Отправьте ваш testnet адрес
5. Получите тестовые TON на баланс

## 🔍 Проверка подключения

После подключения кошелька вы должны увидеть:

- ✅ Сокращенный адрес кошелька (например: `UQAb...cdef`)
- ✅ Баланс TON в testnet
- ✅ Кнопку "Disconnect"

## ❌ Частые проблемы

### Проблема: QR-код не сканируется

**Решение:**

- Убедитесь, что Tonkeeper в режиме testnet
- Попробуйте перезапустить приложение
- Используйте публичный манифест (Решение 1)

### Проблема: "Invalid manifest"

**Решение:**

- Проверьте, что манифест доступен по URL
- Убедитесь, что все поля в манифесте корректны
- Используйте готовый публичный манифест

### Проблема: "Buffer is not defined"

**Решение:**

- Эта проблема уже исправлена в проекте через polyfills
- Если появляется снова, перезапустите dev сервер: `npm run dev`
- Очистите кеш браузера (Cmd+Shift+R на Mac / Ctrl+Shift+R на Windows)

### Проблема: Баланс не отображается

**Решение:**

- Получите testnet TON через @testgiver_ton_bot
- Обновите страницу приложения
- Проверьте, что кошелек в режиме testnet

### Проблема: "Network mismatch"

**Решение:**

- Переключите Tonkeeper в режим testnet
- Убедитесь, что в `.env` установлено `VITE_NETWORK=testnet`

## 🚀 Быстрый старт (рекомендуемый путь)

1. **Установите расширение Tonkeeper для браузера** (проще всего)
2. **Включите testnet в настройках расширения**
3. **Получите testnet TON через @testgiver_ton_bot**
4. **На странице приложения нажмите "Connect Wallet"**
5. **Выберите подключение через расширение**

Готово! 🎉

## 📝 Примечания

- Для локальной разработки проще использовать расширение браузера
- Для тестирования на мобильном используйте ngrok или деплой приложения
- Testnet токены не имеют реальной стоимости
- При деплое на хостинг (Vercel, Netlify и т.д.) создайте собственный манифест с правильным URL

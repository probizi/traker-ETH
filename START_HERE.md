# 🚀 ГОТОВО К ЗАПУСКУ!

Для запуска укажите свой RPC-адрес в локальном файле `.env`.

## ⚡ Быстрый старт (1 минута)

### Шаг 1: Распакуйте
```bash
unzip crypto-income-tracker-ready.zip
cd crypto-income-tracker
cp .env.example .env
```

Перед запуском замените значение `ARB_RPC_URL` в `.env` на адрес вашего провайдера. Храните этот файл локально.

### Шаг 2: Запустите
```bash
docker compose up --build
```

### Шаг 3: Откройте браузер
```
http://localhost:3000
```

**Готово!** 🎉

---

## ✅ Что уже настроено:

- Укажите свой ключ Infura
- ✅ START_BLOCK установлен на 150000000 (быстрая индексация)
- ✅ База данных настроена
- ✅ Все порты сконфигурированы

---

## 🧪 Тестовые адреса

Попробуйте эти адреса для теста:

```
0x47c031236e19d024b42f8AE6780E44A573170703
```

```
0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599
```

---

## 📊 Ожидаемая производительность

С вашим Infura ключом:
- **50 позиций:** ~3-5 минут
- **100 позиций:** ~5-10 минут

---

## 🔍 Проверка статуса

### Логи backend:
```bash
docker compose logs -f backend
```

### Логи всех сервисов:
```bash
docker compose logs -f
```

### Проверка здоровья API:
```bash
curl http://localhost:3001/api/health
```

Должен вернуть:
```json
{"status":"ok"}
```

---

## 🛑 Остановка

```bash
# Остановить
Ctrl + C

# Полная остановка
docker compose down
```

---

## 🔄 Перезапуск

```bash
# Быстрый перезапуск
docker compose restart

# Полный перезапуск с очисткой
docker compose down -v
docker compose up --build
```

---

## 📱 Доступ с другого устройства

Если хотите открыть с телефона/планшета в той же сети:

1. Узнайте IP вашего компьютера:
   ```bash
   # Mac/Linux
   ifconfig | grep "inet "
   
   # Windows
   ipconfig
   ```

2. Откройте на другом устройстве:
   ```
   http://ВАШ_IP:3000
   ```
   Например: `http://192.168.1.100:3000`

---

## 🌐 Развёртывание на хостинге

### Railway.app (рекомендуется)

1. Зарегистрируйтесь на https://railway.app/
2. New Project → Deploy from GitHub
3. Добавьте переменные окружения:
   ```
   ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_INFURA_KEY_HERE
   START_BLOCK=150000000
   ```
4. Railway автоматически развернёт проект!

### Render.com

1. Создайте аккаунт на https://render.com/
2. New → Web Service
3. Подключите GitHub репозиторий
4. Добавьте PostgreSQL базу
5. Установите переменные окружения
6. Deploy!

---

## ❓ Проблемы?

### "Cannot connect to Docker daemon"
**Решение:** Запустите Docker Desktop и подождите, пока он полностью запустится.

### "Port 3000 is already in use"
**Решение:**
```bash
# Найдите процесс
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Остановите его или измените порт в docker-compose.yml
```

### Медленная индексация
**Решение:** Проверьте настройки Infura и START_BLOCK=150000000.

---

## 📖 Дополнительная документация

- **README.md** - Полная документация
- **INFURA_SETUP.md** - Настройка Infura
- **TESTING_GUIDE.md** - Тестирование
- **DEPLOYMENT.md** - Развёртывание в продакшен

---

## 🎯 Первые шаги

1. ✅ Запустите: `docker compose up --build`
2. ✅ Откройте: http://localhost:3000
3. ✅ Введите тестовый адрес
4. ✅ Нажмите "Scan Wallet"
5. ✅ Подождите 3-5 минут
6. ✅ Наслаждайтесь результатом! 🎉

---

**Успешного запуска! 🚀**

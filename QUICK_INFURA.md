# ⚡ Quick Infura Setup (5 minutes)

## 1️⃣ Get Infura Key

1. Go to: **https://infura.io/** → Sign up
2. Create project → Name: "Crypto Tracker"
3. Enable **"Arbitrum One"**
4. Copy URL: `https://arbitrum-mainnet.infura.io/v3/YOUR_KEY`

## 2️⃣ Configure Project

```bash
# Create .env file
cp .env.example .env

# Edit .env
nano .env
```

Add:
```bash
ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY_HERE
START_BLOCK=150000000
```

## 3️⃣ Test Connection (Optional)

```bash
chmod +x test-infura.sh
./test-infura.sh
```

Should see: ✅ All tests passed!

## 4️⃣ Start Application

```bash
docker compose up --build
```

Open: **http://localhost:3000**

---

## 🎯 Performance

- **With Infura**: 3-5 minutes for 50 positions ⚡
- **Without Infura**: 20-30 minutes 🐌

---

## 📚 Need Help?

See **[INFURA_SETUP.md](INFURA_SETUP.md)** for detailed guide with screenshots and troubleshooting.

---

## 🆓 Free Tier Limits

- 100,000 requests/day
- Can index ~50 wallets/day
- Plenty for personal use!

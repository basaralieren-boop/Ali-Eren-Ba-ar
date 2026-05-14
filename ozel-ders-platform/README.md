# Özel Ders OS (eğitmen / koç)

Next.js + Prisma (SQLite) ile öğrenci onboarding, mock/İyzico ödeme webhook iskeleti, ders planı, ders tamamlama raporu ve ödev takibi. Olaylar isteğe bağlı olarak n8n webhook’larına POST edilir.

## Kurulum

```bash
cd ozel-ders-platform
cp .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

- Ana sayfa: `/`
- Öğrenci onboarding: `/onboarding`
- Eğitmen paneli: `/coach/giris` (varsayılan şifre: `demo123`)

## Ortam değişkenleri

`.env.example` dosyasına bakın. n8n üretilen webhook URL’lerini `N8N_WEBHOOK_*` alanlarına yapıştırın. Hatırlatma akışı için `CRON_SECRET` tanımlayıp `GET /api/cron/lessons-today` çağrısında `Authorization: Bearer <CRON_SECRET>` kullanın.

## n8n

`n8n/workflows` altındaki JSON dosyalarını n8n içinde içe aktarın; WhatsApp Cloud API ve ortam değişkenlerini kendi hesabınıza göre doldurun.

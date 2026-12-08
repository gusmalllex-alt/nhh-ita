# คู่มือติดตั้ง MOPH Provider ID Auth Proxy (บนเซิร์ฟเวอร์ในประเทศไทย)

เนื่องจากระบบ **MOPH Provider ID (`provider.id.th`)** อนุญาตให้เชื่อมต่อเฉพาะจาก **IP ภายในประเทศไทย** และไม่ควรนำ `Secret Key` มาไว้ในโค้ดฝั่ง Browser (GitHub Pages) จึงต้องรัน **Auth Proxy** ขนาดเล็กนี้บนเซิร์ฟเวอร์ในประเทศไทย (เช่น Server ของโรงพยาบาลหนองหาน หรือ VPS ในไทย) เพื่อทำหน้าที่แลก OAuth Token และตรวจสอบ `hcode === "11018"` อย่างปลอดภัยตามมาตรฐาน OWASP Top 10

---

## 1. โครงสร้างการทำงาน

```text
[Browser เจ้าหน้าที่]
   │  1) กดเข้าสู่ระบบด้วย Provider ID -> Redirect ไป moph.id.th
   ▼
[moph.id.th] -> Redirect กลับมาพร้อม ?code=...
   │
   │  2) ส่ง { code, redirect_uri } (HTTPS)
   ▼
[Auth Proxy บน Server ในประเทศไทย] (เก็บ Secret Keys ไว้ใน .env)
   │  3) แลก Token กับ moph.id.th & provider.id.th
   │  4) ตรวจสอบ hcode === "11018" (รพ.หนองหาน)
   ▼
[ส่งข้อมูลผู้ใช้ (ไม่มีรหัสผ่าน) กลับให้หน้าเว็บ]
```

---

## 2. ไฟล์ในโฟลเดอร์ `provider-auth-proxy/`

- `server.mjs` — HTTP API Proxy (Node.js 20+ ไม่ต้องลง npm package ภายนอก)
  - `GET /health` — ตรวจสอบสถานะเซิร์ฟเวอร์
  - `POST /api/auth/provider-id` — แลก OAuth Token + ตรวจ `hcode === "11018"`
- `Dockerfile` — สำหรับรันใน Docker (non-root user + healthcheck)
- `docker-compose.yml` — สำหรับสั่งรันด้วยคำสั่งเดียว
- `.env.example` — ตัวอย่างไฟล์ตั้งค่า Credentials

---

## 3. วิธีติดตั้งบนเซิร์ฟเวอร์ในประเทศไทย

### วิธีที่ A: รันด้วย Docker Compose (แนะนำ)

1. คัดลอกโฟลเดอร์ `provider-auth-proxy/` ไปยังเซิร์ฟเวอร์ในประเทศไทย
2. สร้างไฟล์ `.env` จากตัวอย่าง:
   ```bash
   cd provider-auth-proxy
   cp .env.example .env
   ```
3. แก้ไขไฟล์ `.env` แล้วใส่ค่า **Secret Key** ของโรงพยาบาลหนองหาน (`11018`) และกำหนด `ALLOWED_ORIGINS` ให้ตรงกับ URL หน้าเว็บ:
   ```env
   PORT=8080
   ALLOWED_HCODE=11018
   ALLOWED_ORIGINS=https://gusmalllex-alt.github.io,http://localhost:3001

   HEALTH_ID_PRD_CLIENT_ID=019eca47-ca58-7deb-9feb-bd1f06956605
   HEALTH_ID_PRD_SECRET_KEY=<ใส่ Secret Key PRD ของ Health ID>

   PROVIDER_PRD_CLIENT_ID=95e5b7ca-0ff9-4989-bb74-81812eda4d4f
   PROVIDER_PRD_SECRET_KEY=<ใส่ Secret Key PRD ของ Provider ID>
   ```
4. สั่ง Build และ Start Container:
   ```bash
   docker compose up -d --build
   ```
5. ทดสอบว่าบริการทำงานปกติ:
   ```bash
   curl http://127.0.0.1:8080/health
   # ผลลัพธ์ที่คาดหวัง: {"ok":true,"service":"nhh-provider-auth-proxy","hcode":"11018"}
   ```

---

### วิธีที่ B: รันด้วย Node.js 20+ โดยตรง (ไม่ใช้ Docker)

```bash
cd provider-auth-proxy
cp .env.example .env
# แก้ไขไฟล์ .env ให้เรียบร้อย แล้วรัน:
node --env-file=.env server.mjs
```
*(แนะนำให้ใช้ `pm2` หรือ `systemd` ควบคุมโปรเซสเพื่อให้รันอัตโนมัติเมื่อเครื่องรีสตาร์ต)*

---

## 4. ตั้งค่า HTTPS (จำเป็นสำหรับเว็บที่เปิดผ่าน GitHub Pages)

เนื่องจากหน้าเว็บ GitHub Pages ทำงานบน `https://` เบราว์เซอร์จะไม่อนุญาตให้เรียก `http://` ธรรมดา ต้องเปิด **HTTPS** ผ่าน Reverse Proxy เช่น **Caddy** หรือ **Nginx**:

### ตัวอย่าง Caddyfile (ได้ HTTPS อัตโนมัติ)
```caddyfile
ita-auth.yourhospital.go.th {
    reverse_proxy 127.0.0.1:8080
}
```

### ตัวอย่าง Nginx
```nginx
server {
    listen 443 ssl http2;
    server_name ita-auth.yourhospital.go.th;

    ssl_certificate     /etc/letsencrypt/live/ita-auth.yourhospital.go.th/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ita-auth.yourhospital.go.th/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 5. เชื่อมต่อหน้าเว็บ `nhh-ita` เข้ากับ Auth Proxy

1. **สำหรับการ Deploy บน GitHub Pages (`.github/workflows/deploy.yml`)**:
   - ไปที่ GitHub Repository → **Settings → Secrets and variables → Actions**
   - เพิ่ม Repository Variable / Secret ชื่อ `NEXT_PUBLIC_PROVIDER_PROXY_URL`
   - ใส่ค่า URL ของ Auth Proxy เช่น:
     `https://ita-auth.yourhospital.go.th/api/auth/provider-id`
   - และเพิ่ม `NEXT_PUBLIC_PROVIDER_PROXY_URL: ${{ vars.NEXT_PUBLIC_PROVIDER_PROXY_URL }}` ในขั้นตอน `Build (Static Export)` ของไฟล์ `.github/workflows/deploy.yml`
2. **สำหรับการทดสอบในเครื่อง Local (`.env.local`)**:
   ```env
   NEXT_PUBLIC_PROVIDER_PROXY_URL=http://127.0.0.1:8080/api/auth/provider-id
   ```
3. เมื่อตั้งค่า `NEXT_PUBLIC_PROVIDER_PROXY_URL` แล้ว ระบบหน้าเว็บจะส่งคำขอเข้าสู่ระบบ Provider ID ไปที่ Auth Proxy ในประเทศไทยโดยอัตโนมัติ และอัปเดต `Content-Security-Policy` ให้รองรับโดเมนดังกล่าวอัตโนมัติครับ

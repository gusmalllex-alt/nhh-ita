import http from 'node:http';
import { URL } from 'node:url';

const PORT = Number(process.env.PORT || 8080);
const ALLOWED_HCODE = String(process.env.ALLOWED_HCODE || '11018').trim();
const MAX_BODY_BYTES = 16 * 1024; // 16 KB limit to prevent payload abuse

const ALLOWED_ORIGINS = new Set(
  String(
    process.env.ALLOWED_ORIGINS ||
      'https://gusmalllex-alt.github.io,http://localhost:3001,http://127.0.0.1:3001'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
);

function getProviderConfig(env) {
  const isUat = String(env || '').toLowerCase() === 'uat';
  if (isUat) {
    return {
      env: 'uat',
      healthIdUrl: 'https://uat-moph.id.th',
      providerUrl: 'https://uat-provider.id.th',
      healthClientId: String(process.env.HEALTH_ID_UAT_CLIENT_ID || '').trim(),
      healthSecretKey: String(process.env.HEALTH_ID_UAT_SECRET_KEY || '').trim(),
      providerClientId: String(process.env.PROVIDER_UAT_CLIENT_ID || '').trim(),
      providerSecretKey: String(process.env.PROVIDER_UAT_SECRET_KEY || '').trim(),
    };
  }
  return {
    env: 'prd',
    healthIdUrl: 'https://moph.id.th',
    providerUrl: 'https://provider.id.th',
    healthClientId: String(process.env.HEALTH_ID_PRD_CLIENT_ID || '').trim(),
    healthSecretKey: String(process.env.HEALTH_ID_PRD_SECRET_KEY || '').trim(),
    providerClientId: String(process.env.PROVIDER_PRD_CLIENT_ID || '').trim(),
    providerSecretKey: String(process.env.PROVIDER_PRD_SECRET_KEY || '').trim(),
  };
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    let json = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { raw: text };
    }
    return { status: response.status, ok: response.ok, json };
  } finally {
    clearTimeout(timer);
  }
}

async function handleProviderLogin(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const msg = err.message === 'PAYLOAD_TOO_LARGE' ? 'ขนาดข้อมูลใหญ่เกินกำหนด' : 'รูปแบบ JSON ไม่ถูกต้อง';
    return sendJson(res, 400, { status: 'error', message: msg });
  }

  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const redirectUri = typeof body.redirect_uri === 'string' ? body.redirect_uri.trim() : '';
  const env = typeof body.env === 'string' ? body.env.trim() : 'prd';

  if (!code || !redirectUri) {
    return sendJson(res, 400, {
      status: 'error',
      message: 'ข้อมูล OAuth (code หรือ redirect_uri) ไม่ครบถ้วน',
    });
  }

  try {
    const parsedRedirect = new URL(redirectUri);
    if (!['http:', 'https:'].includes(parsedRedirect.protocol)) {
      return sendJson(res, 400, { status: 'error', message: 'redirect_uri ไม่ถูกต้อง' });
    }
  } catch {
    return sendJson(res, 400, { status: 'error', message: 'redirect_uri ไม่ถูกต้อง' });
  }

  const cfg = getProviderConfig(env);
  if (!cfg.healthClientId || !cfg.healthSecretKey || !cfg.providerClientId || !cfg.providerSecretKey) {
    return sendJson(res, 500, {
      status: 'error',
      message: 'ยังไม่ได้ตั้งค่า Health ID / Provider ID Credentials ในไฟล์ .env ของ Auth Proxy',
    });
  }

  try {
    // Step 1: Exchange authorization code for Health ID access_token
    const formParams = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: cfg.healthClientId,
      client_secret: cfg.healthSecretKey,
    });

    const healthRes = await fetchJsonWithTimeout(`${cfg.healthIdUrl}/api/v1/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formParams.toString(),
    });

    const healthAccessToken =
      healthRes.json?.data?.access_token || healthRes.json?.access_token;

    if (!healthRes.ok || !healthAccessToken) {
      const detail =
        healthRes.json?.message_th ||
        healthRes.json?.error_description ||
        healthRes.json?.message ||
        `HTTP ${healthRes.status}`;
      return sendJson(res, 401, {
        status: 'error',
        message: `ยืนยันตัวตนกับ Health ID ไม่สำเร็จ: ${detail}`,
      });
    }

    // Step 2: Exchange Health ID access_token for Provider ID access_token
    const providerTokenRes = await fetchJsonWithTimeout(`${cfg.providerUrl}/api/v1/services/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: cfg.providerClientId,
        secret_key: cfg.providerSecretKey,
        token_by: 'Health ID',
        token: healthAccessToken,
      }),
    });

    const providerAccessToken =
      providerTokenRes.json?.data?.access_token || providerTokenRes.json?.access_token;

    if (!providerTokenRes.ok || !providerAccessToken) {
      const msg =
        providerTokenRes.json?.message_th ||
        providerTokenRes.json?.message ||
        'ไม่พบข้อมูล Provider ID ของบัญชีนี้ กรุณาลงทะเบียน Provider ID ก่อนใช้งาน';
      return sendJson(res, 403, { status: 'error', message: msg });
    }

    // Step 3: Fetch Provider ID Profile & Organizations
    const profileRes = await fetchJsonWithTimeout(
      `${cfg.providerUrl}/api/v1/services/profile?position_type=1`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${providerAccessToken}`,
          'client-id': cfg.providerClientId,
          'secret-key': cfg.providerSecretKey,
        },
      }
    );

    const profileData = profileRes.json?.data;
    if (!profileRes.ok || !profileData) {
      return sendJson(res, 502, {
        status: 'error',
        message: `ไม่สามารถดึงข้อมูลโปรไฟล์จาก Provider ID ได้ (HTTP ${profileRes.status})`,
      });
    }

    // Step 4: Enforce Hospital Code (hcode === "11018")
    const organizations = Array.isArray(profileData.organization)
      ? profileData.organization
      : [];
    const matchedOrg = organizations.find(
      (org) => String(org?.hcode || '').trim() === ALLOWED_HCODE
    );

    if (!matchedOrg) {
      return sendJson(res, 403, {
        status: 'error',
        message: `เฉพาะเจ้าหน้าที่โรงพยาบาลหนองหาน (รหัสหน่วยบริการ ${ALLOWED_HCODE}) เท่านั้นที่สามารถเข้าสู่ระบบได้`,
      });
    }

    const providerId = String(profileData.provider_id || profileData.account_id || '').trim();
    const displayName = String(
      profileData.name_th ||
        `${profileData.firstname_th || ''} ${profileData.lastname_th || ''}`.trim() ||
        providerId
    ).trim();

    if (!providerId) {
      return sendJson(res, 400, {
        status: 'error',
        message: 'ไม่พบรหัส Provider ID ในข้อมูลโปรไฟล์',
      });
    }

    const role = matchedOrg.is_hr_admin || matchedOrg.is_director ? 'admin' : 'staff';

    return sendJson(res, 200, {
      status: 'success',
      user: {
        id: 0,
        username: providerId,
        name: displayName,
        role,
        status: 'approved',
        provider_id: providerId,
        hcode: ALLOWED_HCODE,
        hname_th: matchedOrg.hname_th || 'โรงพยาบาลหนองหาน',
        position: matchedOrg.position || matchedOrg.position_type || '',
      },
    });
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    return sendJson(res, 504, {
      status: 'error',
      message: isTimeout
        ? 'การเชื่อมต่อกับ MOPH Provider ID ใช้เวลานานเกินกำหนด กรุณาลองใหม่อีกครั้ง'
        : 'เกิดข้อผิดพลาดในการเชื่อมต่อ MOPH Provider ID',
    });
  }
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && reqUrl.pathname === '/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'nhh-provider-auth-proxy',
      hcode: ALLOWED_HCODE,
    });
  }

  if (req.method === 'POST' && reqUrl.pathname === '/api/auth/provider-id') {
    return handleProviderLogin(req, res);
  }

  return sendJson(res, 404, { status: 'error', message: 'Not Found' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[nhh-provider-auth-proxy] Listening on port ${PORT} (HCODE: ${ALLOWED_HCODE})`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});

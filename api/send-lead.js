// api/send-lead.js
// Принимает данные формы с сайта и пересылает их в Telegram.
// Токен бота и chat_id хранятся в переменных окружения Vercel,
// поэтому в браузере они больше никогда не появляются.

export default async function handler(req, res) {
  // Разрешаем запросы с вашего сайта (замените на точный домен для безопасности)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const TG_TOKEN = process.env.TG_TOKEN;
  const TG_CHAT = process.env.TG_CHAT;

  if (!TG_TOKEN || !TG_CHAT) {
    return res.status(500).json({ error: 'Server is not configured' });
  }

  try {
    const { data, source } = req.body || {};

    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    const lines = ['🔔 *Новая заявка — rkinside.ru*', `📄 *Страница:* ${source || 'не указана'}`];
    for (const [key, val] of Object.entries(data)) {
      if (typeof val === 'string' && val.trim()) {
        lines.push(`▪️ *${key}:* ${val.trim()}`);
      }
    }

    const tgResponse = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TG_CHAT,
        text: lines.join('\n'),
        parse_mode: 'Markdown',
      }),
    });

    if (!tgResponse.ok) {
      const errText = await tgResponse.text();
      console.error('Telegram error:', errText);
      return res.status(502).json({ error: 'Telegram request failed' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal error' });
  }
}

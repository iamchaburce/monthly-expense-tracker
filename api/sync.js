// api/sync.js — Vercel Serverless Function
// Acts as proxy between the HTML tracker and Google Apps Script
// Phone → Vercel (no CORS) → Google Sheets → back to phone

export default async function handler(req, res) {
  // Allow all origins (your own Vercel frontend)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const GAS_URL = process.env.GAS_URL;

  if (!GAS_URL) {
    return res.status(500).json({ status: 'error', message: 'GAS_URL env variable not set. Add it in Vercel project settings.' });
  }

  try {
    const gasRes = await fetch(GAS_URL, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!gasRes.ok) {
      throw new Error(`GAS responded with HTTP ${gasRes.status}`);
    }

    const data = await gasRes.json();
    return res.status(200).json(data);

  } catch (err) {
    console.error('Proxy error:', err.message);
    return res.status(502).json({
      status: 'error',
      message: 'Could not reach Google Sheets: ' + err.message
    });
  }
}

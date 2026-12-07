// api/tts.js
import https from 'node:https';
import crypto from 'node:crypto';

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sendWsText(socket, text) {
  const payload = Buffer.from(text, 'utf8');
  const mask = crypto.randomBytes(4);
  const masked = Buffer.alloc(payload.length);
  for (let i = 0; i < payload.length; i++) {
    masked[i] = payload[i] ^ mask[i % 4];
  }

  let header;
  if (payload.length < 126) {
    header = Buffer.from([0x81, 0x80 | payload.length]);
  } else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(payload.length), 2);
  }
  socket.write(Buffer.concat([header, mask, masked]));
}

function synthesizeEdgeNeural(text, voice = 'id-ID-ArdiNeural', pitch = '+0Hz', rate = '+0%') {
  return new Promise((resolve, reject) => {
    const trustedToken = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
    const connectionId = crypto.randomUUID().replace(/-/g, '');
    const ticks = Math.floor((Date.now() / 1000 + 11644473600) / 300) * 300 * 10000000;
    const secMsGec = crypto
      .createHash('sha256')
      .update(`${ticks}${trustedToken}`)
      .digest('hex')
      .toUpperCase();

    const path = `/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${trustedToken}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=1-130.0.2849.68&ConnectionId=${connectionId}`;

    const req = https.request({
      hostname: 'speech.platform.bing.com',
      port: 443,
      path,
      method: 'GET',
      headers: {
        Upgrade: 'websocket',
        Connection: 'Upgrade',
        'Sec-WebSocket-Key': crypto.randomBytes(16).toString('base64'),
        'Sec-WebSocket-Version': '13',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
      },
    });

    const timeout = setTimeout(() => {
      req.destroy();
      reject(new Error('Timeout Neural TTS'));
    }, 10000);

    req.on('upgrade', (_res, socket) => {
      const audioChunks = [];
      let rxBuf = Buffer.alloc(0);
      const timestamp = new Date().toISOString();

      const configMsg =
        `X-Timestamp:${timestamp}\r\n` +
        `Content-Type:application/json; charset=utf-8\r\n` +
        `Path:speech.config\r\n\r\n` +
        JSON.stringify({
          context: {
            synthesis: {
              audio: {
                metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' },
                outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
              },
            },
          },
        });

      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='id-ID'>` +
        `<voice name='${voice}'>` +
        `<prosody pitch='${pitch}' rate='${rate}'>${escapeXml(text)}</prosody>` +
        `</voice></speak>`;

      const ssmlMsg =
        `X-RequestId:${connectionId}\r\n` +
        `Content-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${timestamp}\r\n` +
        `Path:ssml\r\n\r\n` +
        ssml;

      sendWsText(socket, configMsg);
      sendWsText(socket, ssmlMsg);

      socket.on('data', (chunk) => {
        rxBuf = Buffer.concat([rxBuf, chunk]);
        while (rxBuf.length >= 2) {
          const opcode = rxBuf[0] & 0x0f;
          let len = rxBuf[1] & 0x7f;
          let offset = 2;

          if (len === 126) {
            if (rxBuf.length < 4) break;
            len = rxBuf.readUInt16BE(2);
            offset = 4;
          } else if (len === 127) {
            if (rxBuf.length < 10) break;
            len = Number(rxBuf.readBigUInt64BE(2));
            offset = 10;
          }

          if (rxBuf.length < offset + len) break;
          const frame = rxBuf.subarray(offset, offset + len);
          rxBuf = rxBuf.subarray(offset + len);

          if (opcode === 1) {
            if (frame.toString('utf8').includes('Path:turn.end')) {
              clearTimeout(timeout);
              socket.end();
              resolve(Buffer.concat(audioChunks));
              return;
            }
          } else if (opcode === 2 && frame.length > 2) {
            const headerLen = frame.readUInt16BE(0);
            if (frame.length > 2 + headerLen) {
              audioChunks.push(frame.subarray(2 + headerLen));
            }
          } else if (opcode === 8) {
            clearTimeout(timeout);
            resolve(Buffer.concat(audioChunks));
            return;
          }
        }
      });

      socket.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    req.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    req.end();
  });
}

async function synthesizeGoogleFallback(text, lang = 'id') {
  const chunks = text.match(/.{1,180}(\s|$)|.{1,180}/g) || [text];
  const buffers = [];
  for (const part of chunks) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(trimmed)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;
    const ttsRes = await fetch(ttsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    });
    if (!ttsRes.ok) throw new Error('Server suara sedang sibuk.');
    buffers.push(Buffer.from(await ttsRes.arrayBuffer()));
  }
  return Buffer.concat(buffers);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const {
      text,
      lang = 'id',
      voice = 'id-ID-ArdiNeural',
      pitch = '+0Hz',
      rate = '+0%',
      proxyUrl,
    } = req.query || {};

    if (proxyUrl) {
      const target = decodeURIComponent(proxyUrl);
      if (!target.startsWith('http://') && !target.startsWith('https://')) {
        return res.status(400).json({ error: 'URL media tidak valid.' });
      }
      const mediaRes = await fetch(target);
      if (!mediaRes.ok) {
        return res.status(mediaRes.status).json({ error: 'Gagal mengambil file media.' });
      }
      const contentType = mediaRes.headers.get('content-type') || 'application/octet-stream';
      const arrayBuf = await mediaRes.arrayBuffer();
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(Buffer.from(arrayBuf));
    }

    const cleanText = (text || '').trim();
    if (!cleanText) {
      return res.status(400).json({ error: 'Teks dialog suara kosong.' });
    }

    let audioBuffer;
    try {
      audioBuffer = await synthesizeEdgeNeural(cleanText, voice, pitch, rate);
      if (!audioBuffer || audioBuffer.length < 200) {
        throw new Error('Empty neural buffer');
      }
    } catch {
      audioBuffer = await synthesizeGoogleFallback(cleanText, lang);
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Gagal membuat suara karakter.' });
  }
}
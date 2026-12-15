import { setTimeout as sleep } from 'node:timers/promises';
const secret = process.env.TELEGRAM_WORKER_SECRET;
const base = new URL(process.env.TELEGRAM_WORKER_BASE_URL || '');
if (!secret || !['https:', 'http:'].includes(base.protocol) || base.username || base.password || (base.protocol === 'http:' && !['localhost','127.0.0.1'].includes(base.hostname) && !base.hostname.endsWith('.railway.internal'))) throw new Error('Invalid worker configuration');
const endpoint = new URL('/api/telegram/worker', base);
const stop = new AbortController();
for (const signal of ['SIGINT','SIGTERM']) process.once(signal, () => stop.abort());
const once = process.argv.includes('--once');
let delay = 60000;
do {
  try {
    const response = await fetch(endpoint, {method:'POST', headers:{authorization:`Bearer ${secret}`}, redirect:'error', signal:AbortSignal.any([stop.signal, AbortSignal.timeout(240000)])});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (result.ok !== true) throw new Error('Unexpected worker response');
    console.log(new Date().toISOString(), 'Telegram worker OK');
    delay = 60000;
  } catch (error) {
    if (stop.signal.aborted) break;
    console.error(new Date().toISOString(), 'Telegram worker failed', error instanceof Error && /^HTTP \d+$/.test(error.message) ? error.message : 'request failed');
    if (once) { process.exitCode = 1; break; }
    delay = Math.min(delay * 2, 300000);
  }
  if (once || stop.signal.aborted) break;
  await sleep(delay, undefined, {signal:stop.signal}).catch(error => {if (!stop.signal.aborted) throw error;});
} while (!stop.signal.aborted);

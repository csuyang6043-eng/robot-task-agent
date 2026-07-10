require('dotenv').config();
const express = require('express');
const path = require('path');
const { runAgent } = require('./src/agent');
const { resetWorld } = require('./src/world');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 简单频率限制：每个 IP 每分钟最多 5 次请求
const rateLimitMap = new Map();
function rateLimit(req, res, next) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 5;

  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, { count: 1, startTime: now });
    return next();
  }

  const record = rateLimitMap.get(ip);
  if (now - record.startTime > windowMs) {
    record.count = 1;
    record.startTime = now;
    return next();
  }

  if (record.count >= maxRequests) {
    return res.status(429).json({ error: '请求过于频繁，请 1 分钟后再试' });
  }

  record.count++;
  next();
}

// 定期清理过期记录，防止内存泄漏
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of rateLimitMap.entries()) {
    if (now - record.startTime > 60 * 1000) rateLimitMap.delete(ip);
  }
}, 5 * 60 * 1000);

app.post('/run', rateLimit, (req, res) => {
  const task = req.body.task;
  if (!task) return res.status(400).json({ error: '缺少 task 参数' });

  const taskStr = String(task).trim();
  if (taskStr.length > 200) return res.status(400).json({ error: '任务描述不能超过 200 字' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  resetWorld();

  send({ type: 'start', task: taskStr });

  runAgent(taskStr, (stepData) => {
    send({ type: 'step', ...stepData });
  })
    .then((finalMsg) => {
      send({ type: 'done', message: finalMsg || '任务完成' });
      res.end();
    })
    .catch((err) => {
      send({ type: 'error', message: err.message });
      res.end();
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`可视化界面已启动: http://localhost:${PORT}`);
});

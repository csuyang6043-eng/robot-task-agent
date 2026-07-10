require('dotenv').config();
const express = require('express');
const path = require('path');
const { runAgent } = require('./src/agent');
const { resetWorld } = require('./src/world');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/run', (req, res) => {
  const task = req.body.task;
  if (!task) return res.status(400).json({ error: '缺少 task 参数' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  resetWorld();

  send({ type: 'start', task });

  runAgent(task, (stepData) => {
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

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`可视化界面已启动: http://localhost:${PORT}`);
});

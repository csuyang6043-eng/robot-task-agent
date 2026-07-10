const { runAgent } = require('./src/agent');

async function main() {
  // 测试任务：让 Agent 把苹果从厨房搬到卧室
  await runAgent('请把厨房里的苹果（apple）搬到卧室（bedroom）');
}

main().catch(console.error);

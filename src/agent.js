require('dotenv').config();
const OpenAI = require('openai');
const { look, move, pick, place, getSnapshot } = require('./world');

const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

const tools = [
  {
    type: 'function',
    function: {
      name: 'look',
      description: '观察当前房间，获取位置、出口、房间内物品和手持物品信息',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'move',
      description: '将机器人移动到指定房间',
      parameters: {
        type: 'object',
        properties: {
          destination: { type: 'string', description: '目标房间名称，如 kitchen / living_room / bedroom / storage' },
        },
        required: ['destination'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'pick',
      description: '拿起当前房间的某个物品',
      parameters: {
        type: 'object',
        properties: {
          itemName: { type: 'string', description: '物品名称，如 apple / book / cup / key' },
        },
        required: ['itemName'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'place',
      description: '将手持物品放置在当前位置',
      parameters: {
        type: 'object',
        properties: {
          itemName: { type: 'string', description: '要放置的物品名称' },
          targetLocation: { type: 'string', description: '目标房间（可选，默认当前房间）' },
        },
        required: ['itemName'],
      },
    },
  },
];

function executeTool(name, args) {
  switch (name) {
    case 'look':  return look();
    case 'move':  return move(args.destination);
    case 'pick':  return pick(args.itemName);
    case 'place': return place(args.itemName, args.targetLocation);
    default:      return { error: `未知工具: ${name}` };
  }
}

async function runAgent(task, onStep) {
  console.log('\n' + '='.repeat(60));
  console.log(`任务: ${task}`);
  console.log('='.repeat(60));

  const messages = [
    {
      role: 'system',
      content: `你是一个控制机器人的 AI Agent，负责在模拟房间环境中完成任务。
环境有四个房间: kitchen(厨房), living_room(客厅), bedroom(卧室), storage(储藏室)。
物品: apple(苹果/厨房), book(书/卧室), cup(马克杯/客厅), key(钥匙/储藏室)。
使用提供的工具来感知环境并执行动作，逐步完成任务。每步先观察，再决策行动。`,
    },
    { role: 'user', content: task },
  ];

  let step = 0;
  const MAX_STEPS = 15;

  while (step < MAX_STEPS) {
    step++;
    console.log(`\n[步骤 ${step}]`);

    const response = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages,
      tools,
      tool_choice: 'auto',
    });

    const msg = response.choices[0].message;
    messages.push(msg);

    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      console.log(`\n[Agent 回答]\n${msg.content}`);
      return msg.content;
    }

    for (const call of msg.tool_calls) {
      const args = JSON.parse(call.function.arguments || '{}');
      console.log(`  -> 调用工具: ${call.function.name}(${JSON.stringify(args)})`);
      const result = executeTool(call.function.name, args);
      console.log(`     结果: ${JSON.stringify(result)}`);

      if (onStep) {
        onStep({
          step,
          tool: call.function.name,
          args,
          result,
          world: getSnapshot(),
        });
      }

      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        content: JSON.stringify(result),
      });
    }
  }

  if (step >= MAX_STEPS) {
    console.log('\n[警告] 达到最大步数限制，任务终止');
  }

  console.log('\n' + '='.repeat(60) + '\n');
}

module.exports = { runAgent };

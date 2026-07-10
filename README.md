# Robot Task Agent

一个基于大语言模型的具身智能 Agent 演示项目。AI 控制一个虚拟机器人，在模拟房间环境中自主完成搬运任务，展示 ReAct（推理+行动）循环的核心机制。

## 演示效果

```
任务: 请把厨房里的苹果（apple）搬到卧室（bedroom）

[步骤 1]  -> look({})
           结果: 在厨房，出口: living_room/storage，物品: [apple]，空手

[步骤 2]  -> pick({"itemName":"apple"})
           结果: 拿起了 apple

[步骤 3]  -> move({"destination":"living_room"})
           结果: 机器人移动到了 living_room

[步骤 5]  -> move({"destination":"bedroom"})
           结果: 机器人移动到了 bedroom

[步骤 6]  -> place({"itemName":"apple"})
           结果: 将 apple 放置在了 bedroom

[Agent 回答] 任务完成！苹果已成功从厨房搬到卧室。
```

## 核心概念

### 具身智能（Embodied Intelligence）

传统 AI 只处理文本，具身智能强调 AI 需要"有身体"——能感知环境、执行动作、接收反馈。本项目用虚拟机器人模拟这一过程：

```
感知（look）→ 思考（LLM）→ 行动（move/pick/place）→ 感知新状态 → ...
```

### ReAct 循环

ReAct = **Re**asoning + **Act**ing，是一种让 LLM 交替推理和行动的范式：

```
Thought: 我需要先观察环境
Action: look()
Observation: 我在厨房，苹果在这里
Thought: 我应该拿起苹果
Action: pick(apple)
...
```

### Function Calling（工具调用）

LLM 不直接输出文字，而是调用结构化工具函数，再将执行结果反馈给模型，形成闭环。

## 项目架构

```
robot-task-agent/
├── index.js          # 入口：定义任务，启动 Agent
├── src/
│   ├── world.js      # 模拟世界：环境状态 + 工具函数
│   └── agent.js      # Agent 核心：ReAct 循环 + Function Calling
├── .env              # API Key（不上传 Git）
├── .gitignore
└── package.json
```

### 分层设计

| 层级 | 文件 | 职责 |
|------|------|------|
| 任务层 | `index.js` | 定义自然语言任务目标 |
| 决策层 | `src/agent.js` | LLM 推理 + 工具调用循环 |
| 环境层 | `src/world.js` | 物理规则 + 状态管理 |

## 模拟环境

### 房间地图

```
[storage] ── [kitchen] ── [living_room] ── [bedroom]
  储藏室        厨房            客厅            卧室
```

房间连通性（只有相邻才能直接移动）：

| 房间 | 可到达的房间 |
|------|-------------|
| kitchen | living_room, storage |
| living_room | kitchen, bedroom |
| bedroom | living_room |
| storage | kitchen |

### 初始物品分布

| 物品 | 位置 | 描述 |
|------|------|------|
| apple | kitchen | 一个红苹果 |
| book | bedroom | 一本技术书籍 |
| cup | living_room | 一个马克杯 |
| key | storage | 一把钥匙 |

### 机器人能力

| 工具 | 参数 | 说明 |
|------|------|------|
| `look()` | 无 | 观察当前位置、出口、物品、手持物 |
| `move(destination)` | 目标房间名 | 移动到相邻房间 |
| `pick(itemName)` | 物品名 | 拿起当前房间的物品（一次只能拿一个）|
| `place(itemName)` | 物品名 | 将手持物品放在当前房间 |

## 快速开始

### 前置要求

- Node.js >= 18
- DeepSeek API Key（[platform.deepseek.com](https://platform.deepseek.com) 注册获取）

### 安装

```bash
git clone https://github.com/csuyang6043-eng/robot-task-agent.git
cd robot-task-agent
npm install
```

### 配置

在项目根目录创建 `.env` 文件：

```
DEEPSEEK_API_KEY=your_api_key_here
```

### 运行

```bash
node index.js
```

### 修改任务

编辑 `index.js`，修改自然语言任务描述：

```js
// 把苹果搬到卧室
await runAgent('请把厨房里的苹果（apple）搬到卧室（bedroom）');

// 把钥匙从储藏室搬到客厅
await runAgent('请把储藏室里的钥匙（key）搬到客厅（living_room）');
```

## 技术栈

| 技术 | 用途 |
|------|------|
| Node.js | 运行时环境 |
| DeepSeek API | LLM 推理（OpenAI 兼容格式） |
| openai SDK | API 调用（复用 OpenAI 兼容层） |
| dotenv | 本地环境变量管理 |

## 扩展方向

- **更复杂的任务**：多物品搬运、条件判断（"如果看到钥匙就拿"）
- **更大的地图**：增加房间数量和物品种类
- **感知增强**：增加摄像头/传感器模拟工具
- **多 Agent 协作**：两个机器人协同完成任务
- **连接真实机器人**：将工具函数替换为实际硬件 API

## License

MIT

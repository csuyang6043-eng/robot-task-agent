# Robot Task Agent

一个基于大语言模型的具身智能 Agent 演示项目。AI 控制一个虚拟机器人，在模拟房间环境中自主完成搬运任务，展示 ReAct（推理+行动）循环的核心机制。

**亮点：可视化 3D 交互场景** — 上帝视角俯瞰机器人实时移动、历史轨迹、持物动画。

## 演示效果

### 3D 可视化界面

```
┌──────────────────────────────────────┬──────────────────┐
│  🌐 Three.js 3D 场景（上帝视角）     │  任务输入         │
│                                      │  ──────────────── │
│   [储藏室]──[厨房🤖🍎]──[客厅]──[卧室] │  步骤日志         │
│              ↑                       │  步骤1 👁 观察     │
│         青色轨迹线                   │  步骤2 ✋ 拿取苹果 │
│                                      │  步骤3 🚶 移动…   │
└──────────────────────────────────────┴──────────────────┘
```

### 命令行输出示例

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
├── server.js         # Web 服务器：Express + SSE 实时推送（可视化模式入口）
├── index.js          # 命令行入口：直接运行 Agent
├── src/
│   ├── world.js      # 模拟世界：环境状态 + 工具函数 + 状态快照
│   └── agent.js      # Agent 核心：ReAct 循环 + Function Calling + 步骤回调
├── public/
│   └── index.html    # 3D 可视化前端（Three.js 上帝视角场景）
├── .env              # API Key（不上传 Git）
├── .gitignore
└── package.json
```

### 分层设计

| 层级 | 文件 | 职责 |
|------|------|------|
| 展示层 | `public/index.html` | Three.js 3D 场景、动画、轨迹、实时日志 |
| 服务层 | `server.js` | HTTP 服务 + SSE 流式推送步骤事件 |
| 任务层 | `index.js` | 命令行任务入口 |
| 决策层 | `src/agent.js` | LLM 推理 + 工具调用循环 + `onStep` 回调 |
| 环境层 | `src/world.js` | 物理规则 + 状态管理 + 快照/重置 |

### 数据流（可视化模式）

```
用户输入任务
    │
    ▼
POST /run (server.js)
    │ SSE 流
    ├─ type:start  → 初始化 3D 场景
    ├─ type:step   → 更新地图 + 触发机器人移动动画
    └─ type:done   → 显示完成消息
```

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

| 物品 | 位置 | 描述 | 3D 颜色 |
|------|------|------|---------|
| apple | kitchen | 一个红苹果 | 🔴 红色球体 |
| book | bedroom | 一本技术书籍 | 🔵 蓝色方块 |
| cup | living_room | 一个马克杯 | 🟠 橙色圆柱 |
| key | storage | 一把钥匙 | 🟡 黄色方块 |

### 机器人能力

| 工具 | 参数 | 说明 |
|------|------|------|
| `look()` | 无 | 观察当前位置、出口、物品、手持物 |
| `move(destination)` | 目标房间名 | 移动到相邻房间（3D 场景中平滑动画） |
| `pick(itemName)` | 物品名 | 拿起当前房间的物品（手持物跟随机器人旋转） |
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

### 运行（3D 可视化模式）

```bash
npm start
```

打开浏览器访问 `http://localhost:3000`，在输入框输入自然语言任务，点击执行即可。

**可视化功能：**
- 🖱️ 鼠标左键拖拽旋转视角
- 🔍 滚轮缩放
- 🤖 机器人实时平滑移动
- 🔵 青色轨迹线记录历史路径
- 📦 拿取物品后跟随机器人旋转

### 运行（命令行模式）

```bash
npm run cli
```

### 修改任务

在可视化界面输入框直接修改，或编辑 `index.js`（命令行模式）：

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
| Express | HTTP 服务器 + SSE 流式推送 |
| Three.js | 3D 场景渲染（WebGL） |
| dotenv | 本地环境变量管理 |

## 在线部署（Railway）

让所有人都能通过公网访问体验，无需本地运行。

### 步骤

1. 访问 [railway.app](https://railway.app)，用 GitHub 账号登录
2. **New Project** → **Deploy from GitHub repo** → 选择 `robot-task-agent`
3. 部署完成后进入项目 → **Variables** → 添加环境变量：
   ```
   DEEPSEEK_API_KEY = your_api_key_here
   ```
4. **Redeploy** → 获得公网 URL（如 `https://robot-task-agent.up.railway.app`）

> **安全保护**：服务内置频率限制（每 IP 每分钟最多 5 次请求），防止 API Key 被滥用。

## 扩展方向

- **更复杂的任务**：多物品搬运、条件判断（"如果看到钥匙就拿"）
- **更大的地图**：增加房间数量和物品种类
- **感知增强**：增加摄像头/传感器模拟工具
- **多 Agent 协作**：两个机器人协同完成任务，各自显示轨迹
- **物理模拟**：碰撞检测、重力、障碍物
- **连接真实机器人**：将工具函数替换为实际硬件 API

## License

MIT

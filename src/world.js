// 模拟机器人世界：房间、物品、机器人状态

const world = {
  robot: {
    location: 'kitchen',
    holding: null,
  },
  rooms: {
    kitchen: { description: '厨房，有炉灶和冰箱', exits: ['living_room', 'storage'] },
    living_room: { description: '客厅，有沙发和茶几', exits: ['kitchen', 'bedroom'] },
    bedroom: { description: '卧室，有床和书桌', exits: ['living_room'] },
    storage: { description: '储藏室，堆满了杂物', exits: ['kitchen'] },
  },
  items: {
    apple: { location: 'kitchen', description: '一个红苹果' },
    book: { location: 'bedroom', description: '一本技术书籍' },
    cup: { location: 'living_room', description: '一个马克杯' },
    key: { location: 'storage', description: '一把钥匙' },
  },
};

// --- 工具函数 ---

function look() {
  const { location, holding } = world.robot;
  const room = world.rooms[location];
  const itemsHere = Object.entries(world.items)
    .filter(([, v]) => v.location === location)
    .map(([name]) => name);

  return {
    location,
    description: room.description,
    exits: room.exits,
    items_here: itemsHere,
    holding: holding || '空手',
  };
}

function move(destination) {
  const { location } = world.robot;
  const room = world.rooms[location];

  if (!world.rooms[destination]) {
    return { success: false, message: `未知地点: ${destination}` };
  }
  if (!room.exits.includes(destination)) {
    return { success: false, message: `无法从 ${location} 直接到达 ${destination}，可用出口: ${room.exits.join(', ')}` };
  }

  world.robot.location = destination;
  return { success: true, message: `机器人移动到了 ${destination}`, current_location: destination };
}

function pick(itemName) {
  if (world.robot.holding) {
    return { success: false, message: `机器人已经拿着 ${world.robot.holding}，无法再拿其他物品` };
  }
  const item = world.items[itemName];
  if (!item) {
    return { success: false, message: `物品不存在: ${itemName}` };
  }
  if (item.location !== world.robot.location) {
    return { success: false, message: `${itemName} 不在当前房间` };
  }

  item.location = 'robot';
  world.robot.holding = itemName;
  return { success: true, message: `拿起了 ${itemName}` };
}

function place(itemName, targetLocation) {
  if (world.robot.holding !== itemName) {
    return { success: false, message: `机器人没有拿着 ${itemName}` };
  }
  const dest = targetLocation || world.robot.location;
  if (!world.rooms[dest]) {
    return { success: false, message: `未知地点: ${dest}` };
  }

  world.items[itemName].location = dest;
  world.robot.holding = null;
  return { success: true, message: `将 ${itemName} 放置在了 ${dest}` };
}

function resetWorld() {
  world.robot.location = 'kitchen';
  world.robot.holding = null;
  world.items.apple.location = 'kitchen';
  world.items.book.location = 'bedroom';
  world.items.cup.location = 'living_room';
  world.items.key.location = 'storage';
}

function getSnapshot() {
  return {
    robot: { ...world.robot },
    items: Object.fromEntries(
      Object.entries(world.items).map(([k, v]) => [k, { ...v }])
    ),
  };
}

module.exports = { world, look, move, pick, place, resetWorld, getSnapshot };

export interface User {
  id: string;
  name: string;
  groups: {
    type: 'A型' | 'B型';
    location: string;
  }[];
}

const rawUsers = [
  // A型 - 川島
  { type: 'A型', location: '川島', names: ['青木 基将', '阿部 蒼大', '久米 吉久', '志摩 貴代', '西村 昌行', '藤井 遥花'] },
  { type: 'A型', location: '川島', names: ['稲井 優磨', '北中 梨香', '橘本 佳樹', '久保 なおみ', '竹内 花', '多田 瑞希', '内藤 純', '宮本 蒼生'] },
  // A型 - 入田
  { type: 'A型', location: '入田', names: ['秋山 聖登', '大村 可南子', '篠原 穂高', '原田 直幸', '宮本 蒼生'] },
  // B型 - 一宮
  { type: 'B型', location: '一宮', names: ['阿部 志乃芙'] },
  // B型 - 川島
  { type: 'B型', location: '川島', names: [
    '井内 健一', '和泉 一也', '大久保 昌子', '大谷 真志', '岡田 智美', '小川 夏枝', '小原 健', '笠井 純', 
    '北谷 京華', '蔵山 市佳', '小松 恵衣', '後藤田 勝之', '住友 哲史', '曾我部 真椰', '津田 姫志', '仁尾 晴香', 
    '西村 杏香', '本田 拓也', '丸岡 真凜', '三江 瞳', '三木 陽介', '三宅 有香', '山口 充紀', '山下 優一', '横山 三姫'
  ] },
  // B型 - 入田
  { type: 'B型', location: '入田', names: [
    '岡 晴久', '後藤田 勝之', '和泉 一也', '篠原 輝和', '四宮 直樹', '杉山 智美', '本田 拓也', '三宅 有香', '山下 優一'
  ] }
] as const;

const processUsers = (): User[] => {
  const userMap = new Map<string, User>();

  rawUsers.forEach(group => {
    group.names.forEach(name => {
      const existing = userMap.get(name);
      if (existing) {
        // Avoid duplicate group entries
        const alreadyInGroup = existing.groups.some(g => g.type === group.type && g.location === group.location);
        if (!alreadyInGroup) {
          existing.groups.push({ type: group.type, location: group.location });
        }
      } else {
        userMap.set(name, {
          id: name, // Using name as ID for now as requested for simplicity
          name,
          groups: [{ type: group.type, location: group.location }]
        });
      }
    });
  });

  return Array.from(userMap.values());
};

export const users = processUsers();

export const groups = [
  { type: 'A型', locations: ['川島', '入田'] },
  { type: 'B型', locations: ['一宮', '川島', '入田'] }
] as const;

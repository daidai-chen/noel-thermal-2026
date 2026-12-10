import type { FortuneItem, ReceiptPayload } from '../types/printer';
import { DEFAULT_THEME_ID } from './themes';

export const WINTER_FORTUNES: FortuneItem[] = [
  {
    code: 'RX-01',
    label: '热红酒处方',
    text: '建议今晚把未完成的事搁置一小时，给大脑留出微醺与走神的冗余。',
  },
  {
    code: 'RX-02',
    label: '降雪许可',
    text: '允许自己像十二月的傍晚一样，早一点暗下来，早一点安心休息。',
  },
  {
    code: 'RX-03',
    label: '恒温提醒',
    text: '世界偶尔降温，但口袋里的耳机、热拿铁和喜欢的人，都算随身暖气。',
  },
  {
    code: 'RX-04',
    label: '好运偏航',
    text: '那些你以为错过的班车，其实都在下一条街拐角处换成了顺风车。',
  },
  {
    code: 'RX-05',
    label: '松弛剂量',
    text: '今日宜慢速咀嚼烤红薯，忌在凌晨两点复盘三年前的某句对话。',
  },
  {
    code: 'RX-06',
    label: '炉火法则',
    text: '不必把每一天都过得耀眼，保持 36.5°C 的稳定燃烧已经很了不起。',
  },
  {
    code: 'RX-07',
    label: '冬日留白',
    text: '最好的圣诞礼物不在清单里，而是明天醒来不必设闹钟的从容。',
  },
  {
    code: 'RX-08',
    label: '信号满格',
    text: '你随手递出的一点善意，正在某个你不知道的角落替你收集好运。',
  },
  {
    code: 'RX-09',
    label: '微光校准',
    text: '偶尔抬头看看路灯和树影，平凡的日子其实一直悄悄自带电影滤镜。',
  },
  {
    code: 'RX-10',
    label: '轻装指南',
    text: '把今年多余的焦虑折进旧日历，明年只带轻便的行李和好胃口出发。',
  },
  {
    code: 'RX-11',
    label: '甜度补给',
    text: '经冬日委员会认定：十二月摄入的肉桂与焦糖热量，由圣诞老人全额报销。',
  },
  {
    code: 'RX-12',
    label: '新年预告',
    text: '一份意料之外的好消息正在派件途中，预计在某个晴朗午后准时签收。',
  },
];

export const PRESET_BLESSINGS: string[] = [
  '愿你在十二月的晚风里，手心有热饮，眼底有微光，所有等待都如期靠岸。',
  '祝你圣诞松弛，冬日恒温；不必匆忙赶路，好风景会自己走到你面前。',
  '把这一年的疲惫都留在雪地里，愿接下来的每一天都像刚拆封的好天气。',
  '愿你的圣诞夜有恰到好处的安静，也有随时可以拨通电话的人。',
  '圣诞快乐。愿热红酒、好音乐与突如其来的小确幸，把你的冬天填满。',
  '愿你被温柔的琐碎接住，今年未竟的小愿望，明年都会带着利息兑现。',
];

export const DEFAULT_RECEIPT_PAYLOAD: ReceiptPayload = {
  to: '远方的你',
  from: '冬日来信',
  msg: PRESET_BLESSINGS[0],
  theme: DEFAULT_THEME_ID,
};

export function pickRandomFortune(excludeCode?: string): FortuneItem {
  const candidates = excludeCode
    ? WINTER_FORTUNES.filter((item) => item.code !== excludeCode)
    : WINTER_FORTUNES;
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index] ?? WINTER_FORTUNES[0];
}

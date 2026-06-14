import type { ISODate } from './types';

export const pad2 = (n: number): string => n.toString().padStart(2, '0');

export const toISODate = (d: Date): ISODate =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export const dayKey = (now: Date, boundaryHour: number): ISODate => {
  const shifted = new Date(now.getTime() - boundaryHour * 3600_000);
  return toISODate(shifted);
};

export const addDays = (date: ISODate, days: number): ISODate => {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
};

export const diffDays = (a: ISODate, b: ISODate): number => {
  const toDate = (s: ISODate) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const ms = toDate(a).getTime() - toDate(b).getTime();
  return Math.round(ms / 86_400_000);
};

export const formatJPDate = (date: ISODate): string => {
  const [y, m, d] = date.split('-').map(Number);
  return `${y}年${m}月${d}日`;
};

export const formatJPShort = (date: ISODate): string => {
  const [, m, d] = date.split('-').map(Number);
  return `${m}/${d}`;
};

export const formatHMS = (totalSec: number): string => {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${pad2(m)}:${pad2(r)}`;
};

export const formatHM = (totalSec: number): string => {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  return `${m}分${pad2(s % 60)}秒`;
};

export const parseHMtoMinutes = (hm: string): number => {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
};

export const weekdayJP = (date: ISODate): string => {
  const [y, m, d] = date.split('-').map(Number);
  return ['日', '月', '火', '水', '木', '金', '土'][new Date(y, m - 1, d).getDay()];
};

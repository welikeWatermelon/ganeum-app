import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { DayRecord } from '@/game/record';
import { monthDays, moveMonth } from '@/game/stats';
import { formatDate } from '@/copy';
import { SketchDay, SketchIcon } from './Sketch';
import { Txt } from './Txt';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

/** 맞힌 날은 채워진 동그라미와 횟수, 풀다 만 날은 점선 동그라미. */
export function Calendar({ records, today }: { records: DayRecord[]; today: string }) {
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const byDate = new Map(records.filter((r) => r.guesses.length > 0).map((r) => [r.date, r]));
  const first = [...byDate.keys(), today].sort()[0].slice(0, 7);
  const [year, m] = month.split('-').map(Number);

  return (
    <View style={styles.calendar}>
      <View style={styles.head}>
        <Move name="back" label="이전 달" hidden={month <= first} onPress={() => setMonth(moveMonth(month, -1))} />
        <Txt size={18} line={44} weight={600} accessibilityRole="header">{year}년 {m}월</Txt>
        <Move name="next" label="다음 달" hidden={month >= thisMonth} onPress={() => setMonth(moveMonth(month, 1))} />
      </View>
      <View style={styles.grid}>
        {WEEK.map((w) => (
          <Txt key={w} size={14} line={24} weight={400} color="sub" center maxFontSizeMultiplier={1.2} style={styles.cell}>{w}</Txt>
        ))}
        {monthDays(month).map((date, i) => (
          <Day key={date ?? `blank${i}`} date={date} record={date ? byDate.get(date) : undefined} today={date === today} />
        ))}
      </View>
    </View>
  );
}

function Day({ date, record, today }: { date: string | null; record?: DayRecord; today: boolean }) {
  if (!date) return <View style={styles.cell} />;
  const solved = record?.result === 'solved';
  const tries = record?.guesses.length;
  const label = formatDate(date) + (solved ? `, ${tries}번 만에 맞힘` : record ? ', 못 맞힘' : '');
  return (
    <View accessible accessibilityLabel={label} style={[styles.cell, styles.day]}>
      <View style={styles.mark}>
        {record && <SketchDay solved={solved} />}
        <Txt size={14} weight={today || solved ? 600 : 400} color={solved ? 'onInk' : today ? 'ink' : 'sub'} maxFontSizeMultiplier={1.2}>{Number(date.slice(8))}</Txt>
      </View>
      {solved && <Txt size={12} line={16} weight={500} color="sub" maxFontSizeMultiplier={1.2} numberOfLines={1}>{tries}번</Txt>}
    </View>
  );
}

function Move({ name, label, hidden, onPress }: { name: 'back' | 'next'; label: string; hidden: boolean; onPress: () => void }) {
  if (hidden) return <View style={styles.move} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.move}>
      <SketchIcon name={name} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  calendar: { alignSelf: 'stretch' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  move: { width: 44, height: 44 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%` },
  day: { height: 52, alignItems: 'center' },
  mark: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});

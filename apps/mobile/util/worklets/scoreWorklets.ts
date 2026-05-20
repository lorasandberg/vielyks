import { ScoreRecord } from "@/app/game/results/[session_id]";
import { interpolate, SharedValue } from "react-native-reanimated";

export function currentPlayerScore(scores: ScoreRecord, pid: number, progress: SharedValue<number>, cid: SharedValue<number>): number {
  "worklet";

  const p = Number(progress.value);
  let segment_p = p % 1;

  if (segment_p === 0 && p > 0) segment_p = 1;

  if (cid.value < 0) return 0;

  const record = scores[pid][cid.value];
  const start = Number(record.total);
  const end = Number(record.total + record.segment);

  return Math.round(interpolate(segment_p, [0, 1], [start, end]));
}

export function getPlayerRank(scores: ScoreRecord, pid: number, progress: SharedValue<number>, cid: SharedValue<number>): number {
  "worklet";

  const thisPlayerTotal = currentPlayerScore(scores, pid, progress, cid);

  let rank = 0;
  const pids = Object.keys(scores).map(Number);
  for (let otherpid of pids) {
    if (pid === otherpid) continue;

    const otherScore = currentPlayerScore(scores, otherpid, progress, cid);
    if (otherScore > thisPlayerTotal || (otherScore === thisPlayerTotal && otherpid < pid) ? 1 : 0) rank++;
  }
  return rank;
}

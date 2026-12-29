import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      collection="leaderboard"
      emptyMessage="No rankings yet."
      renderItem={(entry: Ranking) => `#${entry.rank} ${entry.teamName}: ${entry.totalPoints} points`}
    />
  );
}

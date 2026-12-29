import { CapabilityCard } from './CapabilityCard.js';

type Activity = { _id?: string; type: string; minutes: number; points: number };

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      collection="activities"
      emptyMessage="No activities yet."
      renderItem={(activity: Activity) => `${activity.type}: ${activity.minutes} min, ${activity.points} points`}
    />
  );
}

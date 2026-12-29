import { CapabilityCard } from './CapabilityCard.js';

const demoUserEmail = 'mona@example.com';
type Suggestion = { _id?: string; title: string; reason: string };

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description={`Recommended workouts for ${demoUserEmail}.`}
      path={`/api/workouts/suggestions/${encodeURIComponent(demoUserEmail)}`}
      collection="suggestions"
      emptyMessage="No workout suggestions yet."
      renderItem={(suggestion: Suggestion) => `${suggestion.title}: ${suggestion.reason}`}
    />
  );
}

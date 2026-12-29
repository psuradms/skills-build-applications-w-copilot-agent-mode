import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

const demoUserEmail = 'mona@example.com';
type Suggestion = { _id?: string; title: string; reason: string };
const loadSuggestions = () => getJson<{ suggestions: Suggestion[] }>(
  `/api/workouts/suggestions/${encodeURIComponent(demoUserEmail)}`,
).then(({ suggestions }) => suggestions);

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description={`Recommended workouts for ${demoUserEmail}.`}
      loadItems={loadSuggestions}
      emptyMessage="No workout suggestions yet."
      renderItem={(suggestion) => `${suggestion.title}: ${suggestion.reason}`}
    />
  );
}

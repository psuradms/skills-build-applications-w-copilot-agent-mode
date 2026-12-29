import { CapabilityCard } from './CapabilityCard.js';

type Team = { _id?: string; name: string; mascot: string; members: string[] };

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      collection="teams"
      emptyMessage="No teams yet."
      renderItem={(team: Team) => (
        <>{team.name}{team.mascot && ` (${team.mascot})`}: {team.members.length} {team.members.length === 1 ? 'member' : 'members'}</>
      )}
    />
  );
}

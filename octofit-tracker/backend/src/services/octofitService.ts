import { isObjectIdOrHexString } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object' ||
      !('userId' in input) || !('teamId' in input) || !('type' in input) || !('minutes' in input)) {
    throw Object.assign(new Error('Activity requires userId, teamId, type, and minutes'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || typeof teamId !== 'string' ||
      !isObjectIdOrHexString(userId) || !isObjectIdOrHexString(teamId)) {
    throw Object.assign(new Error('userId and teamId must be valid ObjectIds'), { status: 400 });
  }
  if (typeof type !== 'string' || !type.trim() ||
      typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw Object.assign(new Error('Activity requires a non-blank type and at least one minute'), { status: 400 });
  }

  const [user, team] = await Promise.all([User.exists({ _id: userId }), Team.exists({ _id: teamId })]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity user or team not found'), { status: 404 });
  }

  return Activity.create({ user: user._id, team: team._id, type, minutes, points: minutes, occurredAt: new Date() });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object' ||
      !('name' in input) || typeof input.name !== 'string' || !input.name.trim() ||
      !('mascot' in input) || typeof input.mascot !== 'string' || !input.mascot.trim()) {
    throw Object.assign(new Error('Team requires a non-blank name and mascot'), { status: 400 });
  }

  const { name, mascot } = input;
  const members = 'members' in input ? input.members : [];
  if (!Array.isArray(members) ||
      !members.every((id): id is string => typeof id === 'string' && isObjectIdOrHexString(id))) {
    throw Object.assign(new Error('Team members must be an array of valid user IDs'), { status: 400 });
  }

  const memberIds = [...new Set(members.map((id) => id.toLowerCase()))];
  if (memberIds.length && await User.countDocuments({ _id: { $in: memberIds } }) !== memberIds.length) {
    throw Object.assign(new Error('One or more team members were not found'), { status: 404 });
  }

  return Team.create({ name, mascot, members: memberIds });
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: InstanceType<typeof Team>['_id']; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(totals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map(({ _id, name }) => ({ teamName: name, totalPoints: pointsByTeam.get(_id.toString()) ?? 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

const focusByActivity = new Map([
  ['run', 'endurance'],
  ['cycle', 'endurance'],
  ['walk', 'endurance'],
  ['strength', 'strength'],
]);

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('Workout suggestions user not found'), { status: 404 });
  }

  const latest = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus = latest && focusByActivity.get(latest.type.toLowerCase());
  if (latest && activityFocus) {
    const workouts = await Workout.find({ focus: activityFocus }).lean();
    if (workouts.length) {
      return workouts.map((workout) => ({ ...workout, reason: `Matches your latest activity: ${latest.type}.` }));
    }
  }

  const workouts = await Workout.find({ focus: user.fitnessGoal.toLowerCase() }).lean();
  return workouts.map((workout) => ({ ...workout, reason: `Matches your fitness goal: ${user.fitnessGoal}.` }));
}

export { User };

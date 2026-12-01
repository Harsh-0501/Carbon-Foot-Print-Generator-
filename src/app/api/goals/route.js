import { GoalController } from '@/controllers/goal.controller';

export async function GET(req) {
  return GoalController.getGoals(req);
}

export async function POST(req) {
  return GoalController.createGoal(req);
}

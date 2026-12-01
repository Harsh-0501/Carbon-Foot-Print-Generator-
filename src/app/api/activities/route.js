import { ActivityController } from '@/controllers/activity.controller';

export async function GET(req) {
  return ActivityController.getActivities(req);
}

export async function POST(req) {
  return ActivityController.createActivity(req);
}

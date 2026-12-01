import { ActivityController } from '@/controllers/activity.controller';

export async function GET(req) {
  return ActivityController.getEmissionFactors(req);
}

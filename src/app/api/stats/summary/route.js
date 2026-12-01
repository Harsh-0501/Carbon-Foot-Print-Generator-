import { StatsController } from '@/controllers/stats.controller';

export async function GET(req) {
  return StatsController.getSummary(req);
}

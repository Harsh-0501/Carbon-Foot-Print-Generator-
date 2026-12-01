
import { AIController } from '@/controllers/ai.controller';

export const runtime = 'nodejs';

export async function POST(req) {
    return AIController.getRecommendations(req);
}

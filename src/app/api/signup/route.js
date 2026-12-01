import { AuthController } from '@/controllers/auth.controller';

export async function POST(req) {
  return AuthController.signup(req);
}

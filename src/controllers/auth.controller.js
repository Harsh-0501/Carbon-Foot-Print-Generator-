import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { UserModel, signupSchema } from '@/models/user.model';

export class AuthController {
  static async signup(req) {
    try {
      const body = await req.json();
      const parsed = signupSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { email, password, name, region } = parsed.data;

      const existingUser = await UserModel.findByEmail(email);

      if (existingUser) {
        return NextResponse.json(
          { error: 'A user with this email already exists' },
          { status: 400 }
        );
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const user = await UserModel.create({
        email,
        passwordHash,
        name: name || null,
        region,
      });

      return NextResponse.json(
        {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            region: user.region,
          },
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('Signup error:', error);
      return NextResponse.json(
        { error: 'An unexpected error occurred during signup' },
        { status: 500 }
      );
    }
  }
}

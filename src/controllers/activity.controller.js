import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ActivityModel, activitySchema } from '@/models/activity.model';
import { EmissionFactorModel } from '@/models/emission-factor.model';
import { calculateCO2e } from '@/lib/emissions';

export class ActivityController {
  /**
   * Helper to verify session and return user info
   */
  static async getSessionUser() {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return null;
    }
    return {
      id: session.user.id,
      region: session.user.region || 'US',
    };
  }

  /**
   * GET /api/activities
   */
  static async getActivities(req) {
    const user = await ActivityController.getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const from = searchParams.get('from') || undefined;
    const to = searchParams.get('to') || undefined;

    try {
      const activities = await ActivityModel.findMany({
        userId: user.id,
        category,
        from,
        to,
      });
      return NextResponse.json(activities);
    } catch (error) {
      console.error('Error fetching activities:', error);
      return NextResponse.json(
        { error: 'Failed to fetch activities' },
        { status: 500 }
      );
    }
  }

  /**
   * POST /api/activities
   */
  static async createActivity(req) {
    const user = await ActivityController.getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const body = await req.json();
      const parsed = activitySchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { category, subtype, quantity, unit, date, notes } = parsed.data;

      // Calculate emissions server-side
      let co2eKg;
      try {
        co2eKg = await calculateCO2e({
          category,
          subtype,
          quantity,
          unit,
          region: user.region,
        });
      } catch (calcError) {
        return NextResponse.json(
          { error: calcError.message || 'Emission factor calculation failed' },
          { status: 400 }
        );
      }
      console.log("Creating activity for userId:", user.id);
      const activity = await ActivityModel.create({
        userId: user.id,
        category,
        subtype,
        quantity,
        unit,
        co2eKg,
        date,
        notes: notes || null,
      });

      return NextResponse.json(activity, { status: 201 });
    } catch (error) {
      console.error('Error creating activity:', error);
      return NextResponse.json(
        { error: 'Failed to create activity' },
        { status: 500 }
      );
    }
  }

  /**
   * PATCH /api/activities/[id]
   */
  static async updateActivity(req, { params }) {
    const user = await ActivityController.getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = 'then' in params ? await params : params;
    const { id } = resolvedParams;

    try {
      const existing = await ActivityModel.findById(id);

      if (!existing) {
        return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
      }

      if (existing.userId !== user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const body = await req.json();
      const parsed = activitySchema.safeParse({
        category: body.category ?? existing.category,
        subtype: body.subtype ?? existing.subtype,
        quantity: body.quantity ?? existing.quantity,
        unit: body.unit ?? existing.unit,
        date: body.date ?? existing.date,
        notes: body.notes !== undefined ? body.notes : existing.notes,
      });

      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { category, subtype, quantity, unit, date, notes } = parsed.data;

      // Re-calculate CO2e if metrics changed
      let co2eKg = existing.co2eKg;
      if (
        category !== existing.category ||
        subtype !== existing.subtype ||
        quantity !== existing.quantity ||
        unit !== existing.unit
      ) {
        try {
          co2eKg = await calculateCO2e({
            category,
            subtype,
            quantity,
            unit,
            region: user.region,
          });
        } catch (calcError) {
          return NextResponse.json(
            { error: calcError.message || 'Emission factor calculation failed' },
            { status: 400 }
          );
        }
      }

      const updated = await ActivityModel.update(id, {
        category,
        subtype,
        quantity,
        unit,
        co2eKg,
        date,
        notes: notes || null,
      });

      return NextResponse.json(updated);
    } catch (error) {
      console.error('Error updating activity:', error);
      return NextResponse.json(
        { error: 'Failed to update activity' },
        { status: 500 }
      );
    }
  }

  /**
   * DELETE /api/activities/[id]
   */
  static async deleteActivity(req, { params }) {
    const user = await ActivityController.getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = 'then' in params ? await params : params;
    const { id } = resolvedParams;

    try {
      const existing = await ActivityModel.findById(id);

      if (!existing) {
        return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
      }

      if (existing.userId !== user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      await ActivityModel.delete(id);
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Error deleting activity:', error);
      return NextResponse.json(
        { error: 'Failed to delete activity' },
        { status: 500 }
      );
    }
  }

  /**
   * GET /api/emission-factors
   */
  static async getEmissionFactors(req) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;

    try {
      const factors = await EmissionFactorModel.findMany(category);
      return NextResponse.json(factors);
    } catch (error) {
      console.error('Error fetching emission factors:', error);
      return NextResponse.json(
        { error: 'Failed to fetch emission factors' },
        { status: 500 }
      );
    }
  }
}

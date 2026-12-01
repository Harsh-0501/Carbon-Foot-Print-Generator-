import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { GoalModel, goalSchema } from '@/models/goal.model';
import { prisma } from '@/lib/prisma';

export class GoalController {
  static async getSessionUserId() {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return null;
    }
    return session.user.id;
  }

  /**
   * POST /api/goals
   */
  static async createGoal(req) {
    const userId = await GoalController.getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const body = await req.json();
      const parsed = goalSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { targetReductionPct, periodMonths, startDate } = parsed.data;

      const goal = await GoalModel.create({
        userId,
        targetReductionPct,
        periodMonths,
        startDate,
      });

      return NextResponse.json(goal, { status: 201 });
    } catch (error) {
      console.error('Error creating goal:', error);
      return NextResponse.json(
        { error: 'Failed to create goal' },
        { status: 500 }
      );
    }
  }

  /**
   * GET /api/goals
   */
  static async getGoals(req) {
    const userId = await GoalController.getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const goals = await GoalModel.findMany(userId);

      const goalsWithProgress = await Promise.all(
        goals.map(async (goal) => {
          const startDate = new Date(goal.startDate);

          // Current period end
          const endDate = new Date(startDate);
          endDate.setMonth(endDate.getMonth() + goal.periodMonths);

          // Baseline period start (same duration before the start date)
          const baselineStart = new Date(startDate);
          baselineStart.setMonth(baselineStart.getMonth() - goal.periodMonths);

          // 1. Fetch baseline activities
          const baselineActivities = await prisma.activity.findMany({
            where: {
              userId,
              date: {
                gte: baselineStart,
                lt: startDate,
              },
            },
            select: { co2eKg: true },
          });

          // 2. Fetch current period activities
          const currentActivities = await prisma.activity.findMany({
            where: {
              userId,
              date: {
                gte: startDate,
                lte: endDate,
              },
            },
            select: { co2eKg: true },
          });

          const baselineSum = baselineActivities.reduce((sum, act) => sum + act.co2eKg, 0);
          const currentSum = currentActivities.reduce((sum, act) => sum + act.co2eKg, 0);

          const targetSum = baselineSum * (1 - goal.targetReductionPct / 100);
          const targetSavings = baselineSum * (goal.targetReductionPct / 100);
          const savedEmissions = baselineSum - currentSum;

          let progressPct = 0;
          if (targetSavings > 0) {
            progressPct = Math.max(0, Math.min(100, (savedEmissions / targetSavings) * 100));
          } else if (baselineSum === 0 && currentSum === 0) {
            progressPct = 100;
          }

          return {
            ...goal,
            baselineEmissions: Math.round(baselineSum * 100) / 100,
            currentEmissions: Math.round(currentSum * 100) / 100,
            targetEmissions: Math.round(targetSum * 100) / 100,
            progressPct: Math.round(progressPct * 10) / 10,
          };
        })
      );

      return NextResponse.json(goalsWithProgress);
    } catch (error) {
      console.error('Error fetching goals with progress:', error);
      return NextResponse.json(
        { error: 'Failed to fetch goals' },
        { status: 500 }
      );
    }
  }
}

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ActivityModel } from '@/models/activity.model';

export class StatsController {
  /**
   * GET /api/stats/summary
   */
  static async getSummary(req) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'month';

    try {
      const now = new Date();
      let currentPeriodStart = new Date();
      let previousPeriodStart = new Date();

      if (period === 'week') {
        currentPeriodStart.setDate(now.getDate() - 7);
        previousPeriodStart.setDate(now.getDate() - 14);
      } else if (period === 'year') {
        currentPeriodStart.setFullYear(now.getFullYear() - 1);
        previousPeriodStart.setFullYear(now.getFullYear() - 2);
      } else {
        // default to 'month'
        currentPeriodStart.setDate(now.getDate() - 30);
        previousPeriodStart.setDate(now.getDate() - 60);
      }

      // Fetch all activities since previousPeriodStart via Model
      const activities = await ActivityModel.findManySince(userId, previousPeriodStart);

      // Separate activities
      const currentPeriodActivities = activities.filter(
        (act) => new Date(act.date) >= currentPeriodStart
      );
      const previousPeriodActivities = activities.filter(
        (act) => new Date(act.date) < currentPeriodStart
      );

      // Calculate totals
      const periodTotal = currentPeriodActivities.reduce((sum, act) => sum + act.co2eKg, 0);
      const previousPeriodTotal = previousPeriodActivities.reduce((sum, act) => sum + act.co2eKg, 0);

      // Percentage change
      let percentageChange = 0;
      if (previousPeriodTotal > 0) {
        percentageChange = ((periodTotal - previousPeriodTotal) / previousPeriodTotal) * 100;
      } else if (periodTotal > 0) {
        percentageChange = 100;
      }

      // Totals by category
      const totalsByCategory = {
        transport: 0,
        energy: 0,
        food: 0,
        shopping: 0,
      };

      currentPeriodActivities.forEach((act) => {
        const cat = act.category;
        if (cat in totalsByCategory) {
          totalsByCategory[cat] += act.co2eKg;
        }
      });

      // Generate Trend Timeseries
      const trendMap = new Map();
      const trendData = [];

      if (period === 'week') {
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(now.getDate() - i);
          const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          trendMap.set(key, 0);
        }

        currentPeriodActivities.forEach((act) => {
          const key = new Date(act.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (trendMap.has(key)) {
            trendMap.set(key, trendMap.get(key) + act.co2eKg);
          }
        });
      } else if (period === 'year') {
        for (let i = 11; i >= 0; i--) {
          const d = new Date();
          d.setMonth(now.getMonth() - i);
          const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
          trendMap.set(key, 0);
        }

        currentPeriodActivities.forEach((act) => {
          const key = new Date(act.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
          if (trendMap.has(key)) {
            trendMap.set(key, trendMap.get(key) + act.co2eKg);
          }
        });
      } else {
        for (let i = 29; i >= 0; i--) {
          const d = new Date();
          d.setDate(now.getDate() - i);
          const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          trendMap.set(key, 0);
        }

        currentPeriodActivities.forEach((act) => {
          const key = new Date(act.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (trendMap.has(key)) {
            trendMap.set(key, trendMap.get(key) + act.co2eKg);
          }
        });
      }

      trendMap.forEach((emissions, name) => {
        trendData.push({
          name,
          emissions: Math.round(emissions * 100) / 100,
        });
      });

      return NextResponse.json({
        periodTotal: Math.round(periodTotal * 100) / 100,
        previousPeriodTotal: Math.round(previousPeriodTotal * 100) / 100,
        percentageChange: Math.round(percentageChange * 10) / 10,
        totalsByCategory: {
          transport: Math.round(totalsByCategory.transport * 100) / 100,
          energy: Math.round(totalsByCategory.energy * 100) / 100,
          food: Math.round(totalsByCategory.food * 100) / 100,
          shopping: Math.round(totalsByCategory.shopping * 100) / 100,
        },
        trend: trendData,
      });
    } catch (error) {
      console.error('Error generating summary stats:', error);
      return NextResponse.json(
        { error: 'Failed to generate summary statistics' },
        { status: 500 }
      );
    }
  }
}

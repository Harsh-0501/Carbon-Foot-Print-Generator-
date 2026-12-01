
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ActivityModel } from '@/models/activity.model';

const { generateRecommendations } = require(
    '../../services/geminiservice'
);

export class AIController {

    static async getRecommendations(req) {

        try {
            // 1. Authenticate the user
            const session = await getServerSession(authOptions);

            if (!session?.user?.id) {
                return NextResponse.json(
                    { error: 'Unauthorized' },
                    { status: 401 }
                );
            }

            const userId = session.user.id;

            // 2. Calculate the date range
            const now = new Date();
            const thirtyDaysAgo = new Date();

            thirtyDaysAgo.setDate(now.getDate() - 30);

            // 3. Fetch user's activities
            const records = await ActivityModel.findManySince(
                userId,
                thirtyDaysAgo
            );

            const activities = records.filter(
                (act) => new Date(act.date) <= now
            );

            // 4. Check whether activity data exists
            if (activities.length === 0) {
                return NextResponse.json(
                    {
                        error: 'No activity data available. Add some activities first.'
                    },
                    { status: 400 }
                );
            }

            // 5. Initialize category-wise emissions
            const totalsByCategory = {
                transport: 0,
                energy: 0,
                food: 0,
                shopping: 0
            };

            let totalEmissions = 0;

            // 6. Preprocess activity data
            activities.forEach((activity) => {

                totalEmissions += activity.co2eKg;

                if (Object.hasOwn(totalsByCategory, activity.category)) {
                    totalsByCategory[activity.category] +=
                        activity.co2eKg;
                }
            });

            // Round category values
            for (const category of Object.keys(totalsByCategory)) {
                totalsByCategory[category] = Number(
                    totalsByCategory[category].toFixed(2)
                );
            }

            // 7. Prepare data for Gemini
            const emissionData = {
                period: 'Last 30 days',
                totalEmissions: Number(totalEmissions.toFixed(2)),
                categoryBreakdown: totalsByCategory,
                activityCount: activities.length,
                unit: 'kg CO2e'
            };

            // 8. Generate AI recommendations
            const recommendations =
                await generateRecommendations(emissionData);

            // 9. Return response
            return NextResponse.json({
                success: true,
                emissionData,
                recommendations
            });

        } catch (error) {

            console.error('AI Recommendation Error:', error.status || error.name);

            return NextResponse.json(
                { error: 'Failed to generate AI recommendations' },
                { status: 500 }
            );
        }
    }
}

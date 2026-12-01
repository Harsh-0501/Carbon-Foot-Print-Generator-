import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const goalSchema = z.object({
  targetReductionPct: z.number().min(1, 'Target reduction must be at least 1%').max(100, 'Target reduction cannot exceed 100%'),
  periodMonths: z.number().int().positive('Period in months must be at least 1').default(1),
  startDate: z.preprocess((val) => {
    if (typeof val === 'string') return new Date(val);
    return val;
  }, z.date({ message: 'Valid start date is required' })),
});

export class GoalModel {
  static async findMany(userId) {
    return prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async create(data) {
    return prisma.goal.create({
      data,
    });
  }
}

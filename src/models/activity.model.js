import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const activitySchema = z.object({
  category: z.enum(['transport', 'energy', 'food', 'shopping'], {
    message: 'Category must be one of: transport, energy, food, shopping',
  }),
  subtype: z.string().min(1, 'Subtype is required'),
  quantity: z.number().positive('Quantity must be greater than zero'),
  unit: z.string().min(1, 'Unit is required'),
  date: z.preprocess((val) => {
    if (typeof val === 'string') return new Date(val);
    return val;
  }, z.date({ message: 'Valid date is required' })),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional().nullable(),
});

export class ActivityModel {
  static async findById(id) {
    return prisma.activity.findUnique({
      where: { id },
    });
  }

  static async findMany(params) {
    const { userId, category, from, to } = params;
    const whereClause = { userId };

    if (category) {
      whereClause.category = category;
    }

    if (from || to) {
      whereClause.date = {};
      if (from) whereClause.date.gte = new Date(from);
      if (to) whereClause.date.lte = new Date(to);
    }

    return prisma.activity.findMany({
      where: whereClause,
      orderBy: {
        date: 'desc',
      },
    });
  }

  static async findManySince(userId, date) {
    return prisma.activity.findMany({
      where: {
        userId,
        date: {
          gte: date,
        },
      },
      orderBy: { date: 'asc' },
    });
  }

  static async create(data) {
    return prisma.activity.create({
      data,
    });
  }

  static async update(id, data) {
    return prisma.activity.update({
      where: { id },
      data,
    });
  }

  static async delete(id) {
    return prisma.activity.delete({
      where: { id },
    });
  }
}

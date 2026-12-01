import { prisma } from '@/lib/prisma';

export class EmissionFactorModel {
  static async findById(id) {
    return prisma.emissionFactor.findUnique({
      where: { id },
    });
  }

  static async findMany(category) {
    return prisma.emissionFactor.findMany({
      where: category ? { category } : {},
      orderBy: [{ category: 'asc' }, { subtype: 'asc' }],
    });
  }

  static async resolveFactor(category, subtype, region) {
    let factor = await prisma.emissionFactor.findUnique({
      where: {
        id: `${category}_${subtype}_${region}`,
      },
    });

    if (!factor) {
      factor = await prisma.emissionFactor.findUnique({
        where: {
          id: `${category}_${subtype}_GLOBAL`,
        },
      });
    }

    return factor;
  }
}

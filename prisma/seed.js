const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with emission factors...');
  // Remove old food factors that are no longer used
await prisma.emissionFactor.deleteMany({
  where: {
    id: {
      in: [
        'food_beef_GLOBAL',
        'food_chicken_GLOBAL',
        'food_dairy_GLOBAL',
        'food_vegetables_GLOBAL'
      ]
    }
  }
});
await prisma.emissionFactor.deleteMany({
  where: {
    id: {
      in: [
        'energy_electricity_grid_US',
        'energy_electricity_grid_UK'
      ]
    }
  }
});
await prisma.emissionFactor.deleteMany({
  where: {
    id: {
      in: [
        'transport_bike_petrol_IN',
        'transport_auto_rickshaw_IN',
        'transport_metro_IN'
      ]
    }
  }
});
await prisma.emissionFactor.deleteMany({
  where: {
    region: {
      not: 'IN'
    }
  }
});

  // Core emission factors (approximate figures based on EPA 2023 & DEFRA 2024 tables)
  const factors = [
    // Transport
    {
  category: 'transport',
  subtype: 'bike_petrol',
  region: 'IN',
  unit: 'km',
  factorKg: 0.05,
  source: 'India-specific factor - provisional'
},
{
  category: 'transport',
  subtype: 'auto_rickshaw',
  region: 'IN',
  unit: 'km',
  factorKg: 0.08,
  source: 'India-specific factor - provisional'
},
{
  category: 'transport',
  subtype: 'metro',
  region: 'IN',
  unit: 'km',
  factorKg: 0.03,
  source: 'India-specific factor - provisional'
},
    {
  category: 'transport',
  subtype: 'petrol',
  region: 'IN',
  unit: 'litre',
  factorKg: 2.232,
  source: 'Smart Freight Centre India - India Default GHG Emission Values V1.0 (2025), Tank-to-Wheel'
},
    {
  category: 'transport',
  subtype: 'diesel',
  region: 'IN',
  unit: 'litre',
  factorKg: 2.675,
  source: 'Smart Freight Centre India - India Default GHG Emission Values V1.0 (2025), Tank-to-Wheel'
},
{
  category: 'transport',
  subtype: 'car_petrol',
  region: 'IN',
  unit: 'km',
  factorKg: 0.149,
  source: 'India estimate based on petrol combustion and representative vehicle efficiency'
},

{
  category: 'transport',
  subtype: 'car_diesel',
  region: 'IN',
  unit: 'km',
  factorKg: 0.149,
  source: 'India estimate based on diesel combustion and representative vehicle efficiency'
},


    // Energy
    {
  category: 'energy',
  subtype: 'lpg',
  region: 'IN',
  unit: 'kg',
  factorKg: 3.13,
  source: 'GlobalNxt University'
},
{
  category: 'energy',
  subtype: 'cng',
  region: 'IN',
  unit: 'kg',
  factorKg: 2.855,
  source: 'Smart Freight Centre India - India Default GHG Emission Values V1.0 (2025)'
},
    {
  category: 'energy',
  subtype: 'electricity_grid',
  region: 'IN',
  unit: 'kWh',
  factorKg: 0.727,
  source: 'Government of India - Central Electricity Authority, Baseline Carbon Dioxide Emission Database Version 20.0'
},
    {
  category: 'energy',
  subtype: 'natural_gas',
  region: 'GLOBAL',
  unit: 'kg',
  factorKg: 2.7005904,
  source: 'IPCC 2006 Emissions Factor Database - Natural gas combustion'
},

    // Food
    // Food - India
{ category: 'food', subtype: 'mutton', region: 'IN', unit: 'kg', factorKg: 39.2, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'chicken', region: 'IN', unit: 'kg', factorKg: 6.9, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'fish', region: 'IN', unit: 'kg', factorKg: 5.1, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'eggs', region: 'IN', unit: 'kg', factorKg: 4.8, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'rice', region: 'IN', unit: 'kg', factorKg: 4.0, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'dal', region: 'IN', unit: 'kg', factorKg: 0.9, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'paneer', region: 'IN', unit: 'kg', factorKg: 8.5, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'milk', region: 'IN', unit: 'kg', factorKg: 3.2, source: 'India-specific/verified factor - update with selected Climatiq factor' },
{ category: 'food', subtype: 'vegetables', region: 'IN', unit: 'kg', factorKg: 0.5, source: 'India-specific/verified factor - update with selected Climatiq factor' },

    // Shopping
    {
  category: 'shopping',
  subtype: 'clothing',
  region: 'IN',
  unit: 'USD',
  factorKg: 0.556,
  source: 'Open CEDA 2024 - India'
},
    {
  category: 'shopping',
  subtype: 'electronics',
  region: 'IN',
  unit: 'price',
  factorKg: 85,
  source: '...'
}
  ];

  for (const factor of factors) {
    await prisma.emissionFactor.upsert({
      where: {
        id: `${factor.category}_${factor.subtype}_${factor.region}`
      },
      update: {
        factorKg: factor.factorKg,
        unit: factor.unit,
        source: factor.source
      },
      create: {
        id: `${factor.category}_${factor.subtype}_${factor.region}`,
        category: factor.category,
        subtype: factor.subtype,
        region: factor.region,
        unit: factor.unit,
        factorKg: factor.factorKg,
        source: factor.source
      }
    });
  }

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

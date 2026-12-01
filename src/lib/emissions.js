import { prisma } from './prisma';
import { getUsdToInrRate } from './currency';

// Map local subtypes to Climatiq activity_id values
const CLIMATIQ_ACTIVITY_MAP = {
  car_petrol: 'passenger_vehicle-vehicle_type_car-fuel_source_petrol-engine_size_na-vehicle_class_na',
  car_diesel: 'passenger_vehicle-vehicle_type_car-fuel_source_diesel-engine_size_na-vehicle_class_na',
  car_electric: 'passenger_vehicle-vehicle_type_car-fuel_source_bev-engine_size_na-vehicle_class_na',
  bike_petrol: 'YOUR_ACTIVITY_ID',
auto_rickshaw: 'YOUR_ACTIVITY_ID',
metro: 'YOUR_ACTIVITY_ID',
  bus: 'passenger_vehicle-vehicle_type_bus-fuel_source_na-engine_size_na-vehicle_class_na',
  train: 'passenger_vehicle-vehicle_type_train-fuel_source_na-engine_size_na-vehicle_class_na',
  flight_short_haul: 'passenger_flight-route_type_domestic-class_na',
  flight_long_haul: 'passenger_flight-route_type_long_haul-class_na',
  electricity_grid: 'electricity-supply_grid-source_grid_mix',
  natural_gas: 'fuel-type_natural_gas-combustion_na',
  lpg: 'fuel-type_lpg-fuel_use_energy_industries',
  cng: 'fuel-type_cng-fuel_use_mobile',
  mutton: 'YOUR_ACTIVITY_ID',
fish: 'YOUR_ACTIVITY_ID',
eggs: 'YOUR_ACTIVITY_ID',
rice: 'YOUR_ACTIVITY_ID',
dal: 'YOUR_ACTIVITY_ID',
paneer: 'YOUR_ACTIVITY_ID',
milk: 'food_agriculture-type_dairy_milk',
  chicken: 'food_agriculture-type_poultry',
  vegetables: 'food_agriculture-type_vegetables',
  clothing_item: 'textiles_apparel_leather-type_apparel_clothing',
  electronics_item: 'electrical_equipment-type_computers_peripherals',
};


export async function calculateCO2e({
  category,
  subtype,
  quantity,
  unit,
  region,
  mileage,
}) {
  // Shopping - Clothing
if (category === 'shopping' && subtype === 'clothing') {
  const factor = await prisma.emissionFactor.findUnique({
    where: {
      id: 'shopping_clothing_IN',
    },
  });

  if (!factor) {
    throw new Error('India clothing emission factor not found');
  }

  // User enters INR
  const amountInr = quantity;

  // Get current USD → INR exchange rate
  const usdToInr = await getUsdToInrRate();

  // Convert INR → USD
  const amountUsd = amountInr / usdToInr;

  // USD × kg CO2e/USD
  return amountUsd * factor.factorKg;
}
const useLocalIndiaTransport =
  region === 'IN' &&
  [
    'car_petrol',
    'car_diesel',
    'bike_petrol',
    'auto_rickshaw',
    'metro',
  ].includes(subtype);
  const apiKey = process.env.CLIMATIQ_API_KEY;

 if (
  apiKey &&
  apiKey !== 'your-climatiq-api-key-here' &&
  !useLocalIndiaTransport
) {
    try {
      const activityId = CLIMATIQ_ACTIVITY_MAP[subtype];
      if (activityId) {
        // Map local units to parameters required by Climatiq estimate schemas
        let parameters = {};
        const normalizedUnit = unit.toLowerCase();

        if (normalizedUnit === 'km') {
          parameters = { distance: quantity, distance_unit: 'km' };
        } else if (normalizedUnit === 'kwh') {
          parameters = { energy: quantity, energy_unit: 'kWh' };
        } else if (normalizedUnit === 'kg') {
          parameters = { weight: quantity, weight_unit: 'kg' };
        } else {
          // Default fallback weight parameter for count items (apparel/electronics)
          parameters = { weight: quantity, weight_unit: 'kg' };
        }

        const res = await fetch('https://api.climatiq.io/data/v1/estimate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
         body: JSON.stringify({
  emission_factor: {
  activity_id: activityId,
  data_version: "^latest",
  region: 'IN',
},
  parameters,
}),
        });

        if (res.ok) {
          const data = await res.json();
          if (typeof data.co2e === 'number') {
            console.log(`[Climatiq API] Live calculation successful: ${data.co2e} kg CO2e for subtype '${subtype}'`);
            return data.co2e;
          }
        } else {
          const errText = await res.text();
          console.warn(`[Climatiq API] Request failed (Status: ${res.status}): ${errText}. Falling back to database calculations.`);
        }
      } else {
        console.warn(`[Climatiq API] No activity mapping found for subtype '${subtype}'. Falling back to database calculations.`);
      }
    } catch (apiError) {
      console.warn('[Climatiq API] Error during live calculation request. Falling back to database calculations.', apiError);
    }
  }
// PETROL CAR - MILEAGE BASED
if (category === 'transport' && subtype === 'car_petrol' && mileage) {
  if (mileage <= 0) {
    throw new Error('Petrol car mileage must be greater than 0 km/l');
  }

  const fuelConsumed = quantity / mileage;

  const petrolFactor = await prisma.emissionFactor.findUnique({
    where: {
      id: 'transport_petrol_IN',
    },
  });

  if (!petrolFactor) {
    throw new Error('India petrol emission factor not found');
  }

  return fuelConsumed * petrolFactor.factorKg;
}


// DIESEL CAR - MILEAGE BASED
if (category === 'transport' && subtype === 'car_diesel' && mileage) {
  if (mileage <= 0) {
    throw new Error('Diesel car mileage must be greater than 0 km/l');
  }

  const fuelConsumed = quantity / mileage;

  const dieselFactor = await prisma.emissionFactor.findUnique({
    where: {
      id: 'transport_diesel_IN',
    },
  });

  if (!dieselFactor) {
    throw new Error('India diesel emission factor not found');
  }

  return fuelConsumed * dieselFactor.factorKg;
}
 
  //  Look up EmissionFactor where category+subtype+region match
  let factor = await prisma.emissionFactor.findUnique({
    where: {
      id: `${category}_${subtype}_${region}`,
    },
  });



  if (!factor) {
  throw new Error(
    `No India emission factor found for category: '${category}', subtype: '${subtype}', region: '${region}'`
  );
}

  //  If unit mismatch, throw error 
  if (factor.unit.toLowerCase() !== unit.toLowerCase()) {
    throw new Error(
      `Unit mismatch for subtype '${subtype}': expected '${factor.unit}', but received '${unit}'`
    );
  }

  return quantity * factor.factorKg;
}

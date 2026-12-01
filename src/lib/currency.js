export async function getUsdToInrRate() {
  const response = await fetch(
    'https://api.frankfurter.dev/v2/rate/USD/INR?providers=FBIL'
  );

  if (!response.ok) {
    throw new Error('Failed to fetch USD/INR exchange rate');
  }

  const data = await response.json();

  return data.rate;
}
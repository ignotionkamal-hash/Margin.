import { getUncachableStripeClient } from './stripeClient';

async function createMarginProduct() {
  const stripe = await getUncachableStripeClient();

  // Check if product already exists
  const existingProducts = await stripe.products.search({ query: "name:'Margin Access'" });
  if (existingProducts.data.length > 0) {
    console.log('Margin Access product already exists:', existingProducts.data[0].id);
    const prices = await stripe.prices.list({ product: existingProducts.data[0].id, active: true });
    if (prices.data.length > 0) {
      console.log('Price ID:', prices.data[0].id);
    }
    return;
  }

  // Create the Margin product
  const product = await stripe.products.create({
    name: 'Margin Access',
    description: 'One-time access to Margin pricing calculator. Unlimited projects, no subscriptions.',
    metadata: {
      type: 'one-time',
      app: 'margin',
    }
  });

  console.log('Created product:', product.id);

  // Create the $9 one-time price
  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 900, // $9.00 in cents
    currency: 'usd',
  });

  console.log('Created price:', price.id);
  console.log('\nAdd this price ID to your checkout flow:', price.id);
}

createMarginProduct().catch(console.error);

// Script to add CZK prices to all product variants

const API_URL = 'http://localhost:9000';
const API_KEY = 'pk_fbc4af861edac5fa9b74314fcd341cbf629136da11f4a5f40545458fed6bab5c';

async function main() {
  // 1. Get auth token
  console.log('Getting auth token...');
  const authRes = await fetch(`${API_URL}/auth/user/emailpass`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@lume.shop', password: 'admin123' })
  });
  const { token } = await authRes.json();
  console.log('Token obtained');

  // 2. Get all products with variants
  console.log('Fetching products...');
  const productsRes = await fetch(`${API_URL}/admin/products?expand=variants,variants.prices`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const { products } = await productsRes.json();
  console.log(`Found ${products.length} products`);

  // 3. Update each variant to add CZK price
  for (const product of products) {
    console.log(`\nProcessing: ${product.title}`);

    for (const variant of product.variants) {
      // Get the EUR price amount (they were originally set in CZK but labeled EUR)
      const eurPrice = variant.prices?.find(p => p.currency_code === 'eur');
      const amount = eurPrice?.amount || 10;

      console.log(`  Updating variant: ${variant.title} (amount: ${amount})`);

      // Update variant with all three currencies (keep EUR/USD, add CZK)
      const updateRes = await fetch(`${API_URL}/admin/products/${product.id}/variants/${variant.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prices: [
            { currency_code: 'eur', amount: amount },
            { currency_code: 'usd', amount: Math.round(amount * 1.1) },
            { currency_code: 'czk', amount: amount }
          ]
        })
      });

      if (!updateRes.ok) {
        const error = await updateRes.json();
        console.log(`    Error: ${JSON.stringify(error)}`);
      } else {
        console.log(`    Updated successfully`);
      }
    }
  }

  // 4. Verify prices for CZ region
  console.log('\n\nVerifying CZK prices...');
  const czRegionId = 'reg_01KBDNWFXFA3XCV3TTKWFNCR84';

  const verifyRes = await fetch(`${API_URL}/store/products?region_id=${czRegionId}&fields=*variants.calculated_price`, {
    headers: { 'x-publishable-api-key': API_KEY }
  });
  const verifyData = await verifyRes.json();

  console.log('\nProducts with CZK prices:');
  for (const p of verifyData.products) {
    console.log(`\n${p.title}:`);
    for (const v of p.variants.slice(0, 2)) {
      console.log(`  ${v.title}: ${JSON.stringify(v.calculated_price || v.prices)}`);
    }
  }
}

main().catch(console.error);

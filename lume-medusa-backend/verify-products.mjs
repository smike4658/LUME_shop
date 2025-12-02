const API_KEY = 'pk_fbc4af861edac5fa9b74314fcd341cbf629136da11f4a5f40545458fed6bab5c';
const CZ_REGION = 'reg_01KBDNWFXFA3XCV3TTKWFNCR84';

const res = await fetch(`http://localhost:9000/store/products?region_id=${CZ_REGION}`, {
  headers: { 'x-publishable-api-key': API_KEY }
});

const data = await res.json();

console.log(`Found ${data.products.length} products:\n`);

for (const p of data.products) {
  const price = p.variants[0]?.calculated_price?.calculated_amount;
  console.log(`- ${p.title}: ${price} CZK`);
  console.log(`  Thumbnail: ${p.thumbnail || 'none'}`);
}

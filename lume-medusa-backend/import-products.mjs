// Script to import scraped products from products.json into Medusa
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_URL = 'http://localhost:9000';
const PRODUCTS_FILE = path.join(__dirname, '..', 'products.json');

async function getAuthToken() {
  const res = await fetch(`${API_URL}/auth/user/emailpass`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@lume.shop', password: 'admin123' })
  });
  const data = await res.json();
  return data.token;
}

async function deleteAllProducts(token) {
  console.log('Fetching existing products...');
  const res = await fetch(`${API_URL}/admin/products`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const { products } = await res.json();

  console.log(`Found ${products.length} existing products to delete...`);

  for (const product of products) {
    console.log(`  Deleting: ${product.title}`);
    await fetch(`${API_URL}/admin/products/${product.id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  }

  console.log('All existing products deleted.');
}

async function getSalesChannelAndShippingProfile(token) {
  // Get default sales channel
  const scRes = await fetch(`${API_URL}/admin/sales-channels`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const { sales_channels } = await scRes.json();
  const salesChannelId = sales_channels[0]?.id;

  // Get shipping profile
  const spRes = await fetch(`${API_URL}/admin/shipping-profiles`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const { shipping_profiles } = await spRes.json();
  const shippingProfileId = shipping_profiles[0]?.id;

  return { salesChannelId, shippingProfileId };
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function stripHtml(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function createProduct(token, product, salesChannelId, shippingProfileId) {
  const handle = slugify(product.title);
  const description = stripHtml(product.description);

  // Prepare images array
  const images = product.images.map(img => ({ url: img.original }));

  const productData = {
    title: product.title,
    handle: handle,
    description: description,
    status: 'published',
    shipping_profile_id: shippingProfileId,
    images: images,
    thumbnail: images[0]?.url,
    options: [
      {
        title: 'Varianta',
        values: ['Standardní']
      }
    ],
    variants: [
      {
        title: 'Standardní',
        sku: handle.toUpperCase(),
        manage_inventory: true,
        options: {
          'Varianta': 'Standardní'
        },
        prices: [
          {
            amount: product.price,
            currency_code: 'czk'
          }
        ]
      }
    ],
    sales_channels: [
      { id: salesChannelId }
    ]
  };

  console.log(`Creating product: ${product.title} (${product.price} CZK)`);

  const res = await fetch(`${API_URL}/admin/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(productData)
  });

  if (!res.ok) {
    const error = await res.json();
    console.error(`  Error: ${JSON.stringify(error)}`);
    return null;
  }

  const { product: created } = await res.json();
  console.log(`  Created: ${created.id}`);
  return created;
}

async function setInventoryLevels(token, products) {
  console.log('\nSetting inventory levels...');

  // Get stock location
  const locRes = await fetch(`${API_URL}/admin/stock-locations`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const { stock_locations } = await locRes.json();
  const locationId = stock_locations[0]?.id;

  if (!locationId) {
    console.log('No stock location found, skipping inventory.');
    return;
  }

  // Get all inventory items
  const invRes = await fetch(`${API_URL}/admin/inventory-items`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const { inventory_items } = await invRes.json();

  for (const item of inventory_items) {
    // Set inventory level
    await fetch(`${API_URL}/admin/inventory-items/${item.id}/location-levels`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        location_id: locationId,
        stocked_quantity: 99
      })
    });
  }

  console.log('Inventory levels set.');
}

async function main() {
  console.log('=== Importing Products from lumeobchod.cz ===\n');

  // Load products
  const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
  console.log(`Loaded ${products.length} products from ${PRODUCTS_FILE}\n`);

  // Get auth token
  const token = await getAuthToken();
  console.log('Authenticated.\n');

  // Delete existing products
  await deleteAllProducts(token);
  console.log('');

  // Get sales channel and shipping profile
  const { salesChannelId, shippingProfileId } = await getSalesChannelAndShippingProfile(token);
  console.log(`Sales Channel: ${salesChannelId}`);
  console.log(`Shipping Profile: ${shippingProfileId}\n`);

  // Create products
  const createdProducts = [];
  for (const product of products) {
    const created = await createProduct(token, product, salesChannelId, shippingProfileId);
    if (created) {
      createdProducts.push(created);
    }
  }

  // Set inventory
  await setInventoryLevels(token, createdProducts);

  console.log(`\n=== Done! Imported ${createdProducts.length} products ===`);
}

main().catch(console.error);

import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://www.lumeobchod.cz';
const CATEGORY_URLS = [
    'https://www.lumeobchod.cz/modni-doplnky/',
    'https://www.lumeobchod.cz/doplnky/'
];

const IMAGES_DIR = path.join(__dirname, 'product_images');

if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR);
}

async function fetchHtml(url) {
    const response = await fetch(url);
    return await response.text();
}

async function downloadImage(url, filename) {
    try {
        const response = await fetch(url);
        const buffer = await response.arrayBuffer();
        fs.writeFileSync(path.join(IMAGES_DIR, filename), Buffer.from(buffer));
        return filename;
    } catch (e) {
        console.error(`Failed to download image ${url}:`, e);
        return null;
    }
}

async function scrapeProduct(url) {
    console.log(`Scraping product: ${url}`);
    const html = await fetchHtml(url);
    const $ = cheerio.load(html);

    const title = $('h1').text().trim();
    // Try to find price. It's usually in a specific class or near the buy button.
    // Shoptet often uses .price-final-holder or similar.
    // We'll look for a price pattern if class not found.
    let priceText = $('.price-final-holder').text().trim() || $('.price-final').text().trim();
    if (!priceText) {
        // Fallback: look for text containing "Kč"
        priceText = $('body').text().match(/[\d\s]+Kč/)?.[0] || '0';
    }
    const price = parseInt(priceText.replace(/\D/g, '')) || 0;

    const description = $('.p-detail-inner .description').html() || $('.p-short-description').html() || '';

    // Quantity
    let quantity = 99; // Default fallback

    // Try to find quantity in meta tag
    const inventoryLevel = $('meta[itemprop="inventoryLevel"]').attr('content');
    if (inventoryLevel) {
        quantity = parseInt(inventoryLevel);
    } else {
        // Try to find in availability text (e.g. "Skladem 5 ks")
        const availabilityText = $('.availability-label').text().trim() || $('.availability-value').text().trim();
        const match = availabilityText.match(/(\d+)\s*ks/i);
        if (match) {
            quantity = parseInt(match[1]);
        } else if (availabilityText.toLowerCase().includes('skladem')) {
            quantity = 99;
        } else if (availabilityText.toLowerCase().includes('nedostupné') || availabilityText.toLowerCase().includes('vyprodáno')) {
            quantity = 0;
        }
    }

    // Images
    const images = [];
    const mainImage = $('meta[property="og:image"]').attr('content');
    if (mainImage) images.push(mainImage);

    // Gallery images (Shoptet usually has them in a slider or thumbnails)
    $('.p-thumbnails-inner a').each((i, el) => {
        const href = $(el).attr('href');
        if (href && !images.includes(href)) {
            images.push(href);
        }
    });

    // Download images
    const localImages = [];
    for (let i = 0; i < images.length; i++) {
        const imgUrl = images[i];
        const ext = path.extname(imgUrl).split('?')[0] || '.jpg';
        const filename = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${i}${ext}`;
        // We don't strictly need to download for seeding if we use remote URLs, but good to have backup
        // await downloadImage(imgUrl, filename); 
        localImages.push({ local: filename, original: imgUrl });
    }

    return {
        title,
        price,
        description,
        originalUrl: url,
        images: localImages,
        quantity: quantity
    };
}

async function main() {
    const products = [];
    const visitedUrls = new Set();

    for (const catUrl of CATEGORY_URLS) {
        console.log(`Scanning category: ${catUrl}`);
        const html = await fetchHtml(catUrl);
        const $ = cheerio.load(html);

        // Find product links. Shoptet usually uses .product-item a or .product a
        // We'll look for links that are not system links
        const links = [];
        $('.product a').each((i, el) => {
            let href = $(el).attr('href');
            if (href) {
                if (href.startsWith('/')) {
                    href = BASE_URL + href;
                }
                if (href.startsWith(BASE_URL) && !href.includes('/login/') && !href.includes('/kosik/') && !href.includes('/kontakty/')) {
                    links.push(href);
                }
            }
        });

        // Deduplicate
        const uniqueLinks = [...new Set(links)];

        for (const link of uniqueLinks) {
            if (visitedUrls.has(link)) continue;
            visitedUrls.add(link);

            try {
                const product = await scrapeProduct(link);
                if (product.title && product.quantity > 0) {
                    products.push(product);
                }
            } catch (e) {
                console.error(`Error scraping ${link}:`, e);
            }
        }
    }

    fs.writeFileSync('products.json', JSON.stringify(products, null, 2));
    console.log(`Scraped ${products.length} products. Saved to products.json`);
}

main();

import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f3d3e"/><stop offset="1" stop-color="#1d5e57"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="80" y="80" width="64" height="64" rx="14" fill="#fff"/>
  <path d="M96 98h9l7 20 7-20h9l-11 30h-10z" fill="#0f3d3e"/>
  <text x="164" y="125" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="700" fill="#fff">Versalo</text>
  <text x="80" y="300" font-family="Segoe UI, Arial, sans-serif" font-size="84" font-weight="800" fill="#fff">Sell in 30 languages</text>
  <text x="80" y="400" font-family="Segoe UI, Arial, sans-serif" font-size="84" font-weight="800" fill="#ffb37a">by Friday</text>
  <text x="80" y="520" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#cfe5e0">Translate your Shopify store in one click · Starter $19/month</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og.png');
console.log('public/og.png written');

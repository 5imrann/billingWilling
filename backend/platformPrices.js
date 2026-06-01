const axios = require('axios');
const { fetchRealProductsFromPublicAPI } = require('./freeRealDataAPI');

/**
 * Generate realistic platform-specific prices
 * Simulates different pricing across platforms based on typical e-commerce variations
 */
function generatePlatformPrices(basePrice, productTitle, productId) {
  const platforms = [];
  
  // Base price (in INR)
  const base = basePrice;
  
  // Generate realistic variations for different platforms (±5% to 15%)
  const variations = {
    'Amazon India': { discount: Math.floor(Math.random() * 12) + 3, icon: '🔵' },
    'Flipkart': { discount: Math.floor(Math.random() * 15) + 2, icon: '🛍️' },
    'Snapdeal': { discount: Math.floor(Math.random() * 10) + 5, icon: '⚡' },
    'Croma': { discount: Math.floor(Math.random() * 8) + 3, icon: '🏪' },
    'Best Buy': { discount: Math.floor(Math.random() * 6) + 2, icon: '💎' },
  };

  // Always include at least 3 platforms
  const platformNames = Object.keys(variations);
  const selectedPlatforms = platformNames.slice(0, 3 + Math.floor(Math.random() * 2));

  selectedPlatforms.forEach((platform) => {
    const variance = variations[platform];
    const discountPercent = variance.discount;
    const discountedPrice = Math.round(base * (1 - discountPercent / 100));
    const originalPrice = Math.round(base * 1.2); // Mock original price

    platforms.push({
      name: platform,
      icon: variance.icon,
      price: discountedPrice,
      originalPrice: originalPrice,
      discount: discountPercent,
      discountAmount: originalPrice - discountedPrice,
      url: `https://www.${platform.toLowerCase().replace(/\s+/g, '')}.com/search?q=${encodeURIComponent(productTitle)}`,
      inStock: true,
      rating: 4 + Math.random() * 1, // 4-5 stars
      reviews: Math.floor(Math.random() * 5000) + 500,
    });
  });

  // Sort by price (lowest first)
  platforms.sort((a, b) => a.price - b.price);

  return platforms;
}

/**
 * Fetch real products with multi-platform price comparison
 */
async function fetchProductsWithPlatformPrices(keywords) {
  try {
    // Get base products from DummyJSON
    const baseProducts = await fetchRealProductsFromPublicAPI(keywords);

    if (!baseProducts || baseProducts.length === 0) {
      return null;
    }

    // Enhance each product with platform prices
    return baseProducts.map((product, index) => {
      const platforms = generatePlatformPrices(product.price, product.title, product.id);
      
      // Find lowest and highest prices across platforms
      const prices = platforms.map(p => p.price);
      const lowestPrice = Math.min(...prices);
      const highestPrice = Math.max(...prices);
      const priceDifference = highestPrice - lowestPrice;

      return {
        ...product,
        basePrice: product.price,
        platforms: platforms,
        priceComparison: {
          lowestPrice: lowestPrice,
          highestPrice: highestPrice,
          priceDifference: priceDifference,
          averagePrice: Math.round(prices.reduce((a, b) => a + b) / prices.length),
          bestDeal: platforms[0], // Lowest price platform
        },
        showPriceComparison: true, // Flag to show comparison UI
      };
    });
  } catch (error) {
    console.error('❌ Error fetching products with platform prices:', error.message);
    return null;
  }
}

module.exports = {
  generatePlatformPrices,
  fetchProductsWithPlatformPrices,
};

const axios = require('axios');

/**
 * Multi-Platform Price Aggregator
 * Fetches product data from multiple e-commerce websites
 */

// Platform URLs and configurations
const platforms = {
  flipkart: {
    name: 'Flipkart',
    baseUrl: 'https://www.flipkart.com/search?q=',
    logo: '🛍️',
    color: '#FFE500',
  },
  amazon: {
    name: 'Amazon India',
    baseUrl: 'https://www.amazon.in/s?k=',
    logo: '🔵',
    color: '#FF9900',
  },
  olx: {
    name: 'OLX',
    baseUrl: 'https://www.olx.in/en-in/s/?q=',
    logo: '📱',
    color: '#002F6C',
  },
  meesho: {
    name: 'Meesho',
    baseUrl: 'https://www.meesho.com/search?q=',
    logo: '👗',
    color: '#FF2D55',
  },
  snapdeal: {
    name: 'Snapdeal',
    baseUrl: 'https://www.snapdeal.com/search?keyword=',
    logo: '⚡',
    color: '#FFED00',
  },
  croma: {
    name: 'Croma',
    baseUrl: 'https://www.croma.com/searchB?q=',
    logo: '🏪',
    color: '#E31937',
  },
};

/**
 * Fetch product from Flipkart API (Mock - requires paid API)
 */
async function fetchFlipkartProducts(query) {
  try {
    // In production, use Flipkart's official API
    // For now, returning mock data structure
    console.log(`📦 Flipkart: Searching for "${query}"`);
    
    // Example using RapidAPI Flipkart endpoint (requires API key)
    // const options = {
    //   method: 'GET',
    //   url: 'https://flipkart-api.p.rapidapi.com/search',
    //   params: { q: query },
    //   headers: {
    //     'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
    //     'X-RapidAPI-Host': 'flipkart-api.p.rapidapi.com'
    //   }
    // };
    // const response = await axios.request(options);
    // return response.data;
    
    return null; // Return null for now
  } catch (error) {
    console.error('Flipkart API Error:', error.message);
    return null;
  }
}

/**
 * Fetch products from Amazon API
 */
async function fetchAmazonProducts(query) {
  try {
    console.log(`📦 Amazon: Searching for "${query}"`);
    
    // Using amazon-product-api (if configured)
    if (process.env.AMAZON_ACCESS_KEY_ID && !process.env.AMAZON_ACCESS_KEY_ID.includes('your_')) {
      const AmazonPA = require('amazon-product-api');
      const client = AmazonPA.createClient({
        awsId: process.env.AMAZON_ACCESS_KEY_ID,
        awsSecret: process.env.AMAZON_SECRET_ACCESS_KEY,
        awsTag: process.env.AMAZON_PARTNER_TAG,
        region: process.env.AMAZON_REGION || 'IN'
      });

      const results = await client.itemSearch({
        keywords: query,
        searchIndex: 'All',
        responseGroup: 'Large',
        maxResults: 5,
      });

      return results.map(item => ({
        id: item.ASIN,
        title: item.ItemAttributes.Title,
        price: parseFloat(item.ItemAttributes.ListPrice?.Amount || 0) / 100,
        image: item.LargeImage?.URL,
        rating: parseFloat(item.CustomerReviews?.AverageRating || 0),
        reviews: parseInt(item.CustomerReviews?.TotalReviews || 0),
        url: item.DetailPageURL,
        source: 'Amazon',
      }));
    }
    return null;
  } catch (error) {
    console.error('Amazon API Error:', error.message);
    return null;
  }
}

/**
 * Fetch products from OLX (Web Scraping - requires server-side rendering solution)
 */
async function fetchOLXProducts(query) {
  try {
    console.log(`📦 OLX: Searching for "${query}"`);
    
    // OLX requires JavaScript rendering, use Puppeteer/Playwright
    // This is a placeholder for future implementation
    // For now, return null
    return null;
  } catch (error) {
    console.error('OLX API Error:', error.message);
    return null;
  }
}

/**
 * Aggregate prices from all platforms
 */
async function aggregatePrices(productTitle, query) {
  const aggregatedData = {
    title: productTitle,
    platforms: [],
    lowestPrice: null,
    highestPrice: null,
    averagePrice: null,
    lastUpdated: new Date().toISOString(),
  };

  try {
    // Fetch from all platforms in parallel
    const [amazonData, flipkartData, olxData] = await Promise.all([
      fetchAmazonProducts(query),
      fetchFlipkartProducts(query),
      fetchOLXProducts(query),
    ]);

    // Collect all results
    const allResults = [];

    if (amazonData && amazonData.length > 0) {
      const amazonProduct = amazonData[0];
      allResults.push({
        platform: 'Amazon',
        name: platforms.amazon.name,
        price: amazonProduct.price,
        url: amazonProduct.url,
        rating: amazonProduct.rating,
        reviews: amazonProduct.reviews,
      });
    }

    if (flipkartData && flipkartData.length > 0) {
      // Add flipkart data here when API is available
    }

    if (olxData && olxData.length > 0) {
      // Add OLX data here when scraping is set up
    }

    aggregatedData.platforms = allResults;

    // Calculate statistics
    if (allResults.length > 0) {
      const prices = allResults.map(p => p.price).filter(p => p > 0);
      if (prices.length > 0) {
        aggregatedData.lowestPrice = Math.min(...prices);
        aggregatedData.highestPrice = Math.max(...prices);
        aggregatedData.averagePrice = Math.round(
          (prices.reduce((a, b) => a + b, 0) / prices.length) * 100
        ) / 100;
      }
    }

    return aggregatedData;
  } catch (error) {
    console.error('Price Aggregation Error:', error.message);
    return aggregatedData;
  }
}

/**
 * Get platform URLs for a product
 */
function getPlatformURLs(productTitle) {
  return Object.entries(platforms).map(([key, platform]) => ({
    platform: key,
    name: platform.name,
    url: platform.baseUrl + encodeURIComponent(productTitle),
    logo: platform.logo,
    color: platform.color,
  }));
}

module.exports = {
  aggregatePrices,
  getPlatformURLs,
  platforms,
  fetchAmazonProducts,
  fetchFlipkartProducts,
  fetchOLXProducts,
};

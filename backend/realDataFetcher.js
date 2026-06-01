const axios = require('axios');

/**
 * Real Data Fetcher for E-commerce Products
 * Fetches actual product data from real e-commerce APIs
 */

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = 'real-time-amazon-data.p.rapidapi.com';

/**
 * Fetch real products from Amazon using RapidAPI
 * @param {string} keywords - Search keywords
 * @param {number} pageNumber - Page number for pagination
 */
async function fetchRealAmazonProducts(keywords, pageNumber = 1) {
  if (!RAPIDAPI_KEY || RAPIDAPI_KEY.includes('your_')) {
    console.log('⚠️  RapidAPI key not configured. Using dummy data.');
    return null;
  }

  try {
    console.log(`🔍 Fetching real Amazon data for: "${keywords}"`);
    
    const options = {
      method: 'GET',
      url: 'https://real-time-amazon-data.p.rapidapi.com/search',
      params: {
        query: keywords,
        page: pageNumber.toString(),
        country: 'IN'
      },
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      }
    };

    const response = await axios.request(options);

    // Transform Amazon API response to our format
    if (response.data?.data?.products) {
      return response.data.data.products.map((product, index) => ({
        id: product.asin || `amazon-${index}`,
        title: product.product_title || 'Unknown Product',
        price: parseFloat(product.product_price?.replace(/[^0-9.]/g, '') || 0),
        previousPrice: parseFloat(product.product_original_price?.replace(/[^0-9.]/g, '') || 0),
        image: product.product_photo || 'https://picsum.photos/400/400?random=default',
        description: product.product_title || 'Amazon Product',
        rating: parseFloat(product.product_star_rating || 0),
        reviews: parseInt(product.product_num_ratings || 0),
        category: 'electronics',
        url: `https://www.amazon.in/s?k=${encodeURIComponent(keywords)}`,
        source: 'Amazon',
        availability: product.product_availability || 'Check availability'
      }));
    }
    
    return null;
  } catch (error) {
    console.error('❌ Amazon RapidAPI Error:', error.message);
    return null;
  }
}

/**
 * Fetch real products from Flipkart using RapidAPI
 * @param {string} keywords - Search keywords
 */
async function fetchRealFlipkartProducts(keywords) {
  if (!RAPIDAPI_KEY || RAPIDAPI_KEY.includes('your_')) {
    console.log('⚠️  RapidAPI key not configured. Using dummy data.');
    return null;
  }

  try {
    console.log(`🔍 Fetching real Flipkart data for: "${keywords}"`);
    
    const options = {
      method: 'GET',
      url: 'https://flipkart-scraper.p.rapidapi.com/products/search',
      params: {
        query: keywords,
        page: '1'
      },
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'flipkart-scraper.p.rapidapi.com'
      }
    };

    const response = await axios.request(options);

    if (response.data?.products) {
      return response.data.products.map((product, index) => ({
        id: product.productId || `flipkart-${index}`,
        title: product.productTitle || 'Unknown Product',
        price: parseFloat(product.price || 0),
        previousPrice: parseFloat(product.originalPrice || 0),
        image: product.image || 'https://picsum.photos/400/400?random=default',
        description: product.productTitle || 'Flipkart Product',
        rating: parseFloat(product.rating || 0),
        reviews: parseInt(product.reviewCount || 0),
        category: product.category || 'general',
        url: `https://www.flipkart.com/search?q=${encodeURIComponent(keywords)}`,
        source: 'Flipkart',
        discount: product.discount || '0%'
      }));
    }

    return null;
  } catch (error) {
    console.error('❌ Flipkart RapidAPI Error:', error.message);
    return null;
  }
}

/**
 * Fetch real products from multiple sources and aggregate
 * @param {string} keywords - Search keywords
 */
async function fetchRealProductsFromMultipleSources(keywords) {
  try {
    const results = {};

    // Try to fetch from Amazon
    const amazonProducts = await fetchRealAmazonProducts(keywords);
    if (amazonProducts) {
      results.amazon = amazonProducts;
      console.log(`✅ Got ${amazonProducts.length} products from Amazon`);
    }

    // Try to fetch from Flipkart
    const flipkartProducts = await fetchRealFlipkartProducts(keywords);
    if (flipkartProducts) {
      results.flipkart = flipkartProducts;
      console.log(`✅ Got ${flipkartProducts.length} products from Flipkart`);
    }

    return results;
  } catch (error) {
    console.error('❌ Error fetching from multiple sources:', error.message);
    return {};
  }
}

/**
 * Get real product details from Amazon
 * @param {string} asin - Amazon ASIN product ID
 */
async function fetchRealAmazonProductDetails(asin) {
  if (!RAPIDAPI_KEY || RAPIDAPI_KEY.includes('your_')) {
    return null;
  }

  try {
    const options = {
      method: 'GET',
      url: 'https://real-time-amazon-data.p.rapidapi.com/product-details',
      params: {
        asin: asin,
        country: 'IN'
      },
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      }
    };

    const response = await axios.request(options);

    if (response.data?.data) {
      const product = response.data.data;
      return {
        id: product.asin,
        title: product.product_title,
        price: parseFloat(product.product_price?.replace(/[^0-9.]/g, '') || 0),
        image: product.product_photo,
        description: product.product_description || product.product_title,
        rating: parseFloat(product.product_star_rating || 0),
        reviews: parseInt(product.product_num_ratings || 0),
        url: product.product_url,
        availability: product.product_availability,
        specifications: product.product_specifications || {}
      };
    }

    return null;
  } catch (error) {
    console.error('❌ Error fetching product details:', error.message);
    return null;
  }
}

module.exports = {
  fetchRealAmazonProducts,
  fetchRealFlipkartProducts,
  fetchRealProductsFromMultipleSources,
  fetchRealAmazonProductDetails
};

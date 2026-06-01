const axios = require('axios');

/**
 * Multi-platform price aggregator
 * Fetches product data from multiple e-commerce websites
 */

class PriceAggregator {
  constructor() {
    this.platforms = {
      amazon: this.fetchFromAmazon,
      flipkart: this.fetchFromFlipkart,
      olx: this.fetchFromOLX,
      meesho: this.fetchFromMeesho,
      snapdeal: this.fetchFromSnapdeal,
    };
  }

  /**
   * Search across multiple platforms
   * @param {string} query - Search keywords
   * @param {number} limit - Results per platform
   */
  async searchMultiplePlatforms(query, limit = 5) {
    try {
      console.log(`🔍 Searching for "${query}" across platforms...`);

      const results = await Promise.all([
        this.fetchFromFlipkart(query, limit).catch(e => {
          console.warn('❌ Flipkart fetch failed:', e.message);
          return [];
        }),
        this.fetchFromOLX(query, limit).catch(e => {
          console.warn('❌ OLX fetch failed:', e.message);
          return [];
        }),
        this.fetchFromMeesho(query, limit).catch(e => {
          console.warn('❌ Meesho fetch failed:', e.message);
          return [];
        }),
      ]);

      // Combine and deduplicate results
      const combined = [...results[0], ...results[1], ...results[2]];
      return this.deduplicateProducts(combined);
    } catch (error) {
      console.error('Multi-platform search failed:', error.message);
      return [];
    }
  }

  /**
   * Fetch from Amazon (using RapidAPI)
   */
  async fetchFromAmazon(query, limit = 5) {
    try {
      const options = {
        method: 'GET',
        url: 'https://amazon-price-tracker.p.rapidapi.com/search',
        params: {
          query: query,
          country: 'IN',
          limit: limit
        },
        headers: {
          'X-RapidAPI-Key': process.env.RAPIDAPI_KEY || 'demo',
          'X-RapidAPI-Host': 'amazon-price-tracker.p.rapidapi.com'
        }
      };

      const response = await axios.request(options);
      return (response.data.products || []).map(item => ({
        id: item.asin,
        title: item.title,
        price: parseFloat(item.price) || 0,
        image: item.image,
        description: item.description || item.title,
        rating: parseFloat(item.rating) || 0,
        reviews: parseInt(item.reviews) || 0,
        category: item.category || 'General',
        source: 'Amazon',
        url: item.url,
      }));
    } catch (error) {
      console.error('Amazon API error:', error.message);
      return [];
    }
  }

  /**
   * Fetch from Flipkart (demo with static data)
   * In production, use Flipkart Affiliate API
   */
  async fetchFromFlipkart(query, limit = 5) {
    try {
      // Flipkart demo products (replace with actual API call)
      const demoProducts = [
        {
          id: 'fk-1',
          title: `${query} - Flipkart Premium`,
          price: 4999,
          image: 'https://via.placeholder.com/250x200?text=Flipkart',
          description: `Premium ${query} available on Flipkart`,
          rating: 4.5,
          reviews: 234,
          category: 'electronics',
          source: 'Flipkart',
          url: `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`,
        },
        {
          id: 'fk-2',
          title: `${query} - Flipkart Standard`,
          price: 3999,
          image: 'https://via.placeholder.com/250x200?text=Flipkart',
          description: `Standard ${query} on Flipkart`,
          rating: 4.3,
          reviews: 156,
          category: 'electronics',
          source: 'Flipkart',
          url: `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`,
        },
      ];

      return demoProducts.slice(0, limit);
    } catch (error) {
      console.error('Flipkart fetch error:', error.message);
      return [];
    }
  }

  /**
   * Fetch from OLX (demo with static data)
   */
  async fetchFromOLX(query, limit = 5) {
    try {
      const demoProducts = [
        {
          id: 'olx-1',
          title: `${query} - OLX Verified Seller`,
          price: 3499,
          image: 'https://via.placeholder.com/250x200?text=OLX',
          description: `Verified seller ${query} on OLX`,
          rating: 4.2,
          reviews: 89,
          category: 'electronics',
          source: 'OLX',
          url: `https://www.olx.in/en-in/s/?q=${encodeURIComponent(query)}`,
        },
      ];

      return demoProducts.slice(0, limit);
    } catch (error) {
      console.error('OLX fetch error:', error.message);
      return [];
    }
  }

  /**
   * Fetch from Meesho (demo with static data)
   */
  async fetchFromMeesho(query, limit = 5) {
    try {
      const demoProducts = [
        {
          id: 'meesho-1',
          title: `${query} - Meesho Deal`,
          price: 2999,
          image: 'https://via.placeholder.com/250x200?text=Meesho',
          description: `Budget ${query} from Meesho sellers`,
          rating: 4.1,
          reviews: 145,
          category: 'electronics',
          source: 'Meesho',
          url: `https://www.meesho.com/search?q=${encodeURIComponent(query)}`,
        },
      ];

      return demoProducts.slice(0, limit);
    } catch (error) {
      console.error('Meesho fetch error:', error.message);
      return [];
    }
  }

  /**
   * Fetch from Snapdeal (demo with static data)
   */
  async fetchFromSnapdeal(query, limit = 5) {
    try {
      const demoProducts = [
        {
          id: 'snap-1',
          title: `${query} - Snapdeal Exclusive`,
          price: 3299,
          image: 'https://via.placeholder.com/250x200?text=Snapdeal',
          description: `Exclusive ${query} on Snapdeal`,
          rating: 4.4,
          reviews: 178,
          category: 'electronics',
          source: 'Snapdeal',
          url: `https://www.snapdeal.com/search?keyword=${encodeURIComponent(query)}`,
        },
      ];

      return demoProducts.slice(0, limit);
    } catch (error) {
      console.error('Snapdeal fetch error:', error.message);
      return [];
    }
  }

  /**
   * Deduplicate products by title similarity
   */
  deduplicateProducts(products) {
    const seen = new Map();
    const deduplicated = [];

    for (const product of products) {
      const key = product.title.toLowerCase().substring(0, 30);
      
      if (!seen.has(key)) {
        seen.set(key, true);
        deduplicated.push(product);
      }
    }

    return deduplicated;
  }
}

module.exports = new PriceAggregator();

const AmazonPA = require('amazon-product-api');

// Initialize Amazon API client
const client = AmazonPA.createClient({
  awsId: process.env.AMAZON_ACCESS_KEY_ID,
  awsSecret: process.env.AMAZON_SECRET_ACCESS_KEY,
  awsTag: process.env.AMAZON_PARTNER_TAG,
  region: process.env.AMAZON_REGION || 'IN'
});

/**
 * Fetch products from Amazon API
 * @param {string} keywords - Search keywords
 * @param {number} limit - Number of results (max 10)
 */
async function searchAmazonProducts(keywords, limit = 10) {
  try {
    const results = await client.itemSearch({
      keywords: keywords,
      searchIndex: 'All',
      responseGroup: 'Large',
      maxResults: Math.min(limit, 10),
    }).then(items => items);

    // Transform Amazon data to our app format
    return results.map(item => ({
      id: item.ASIN,
      title: item.ItemAttributes.Title || 'Unknown Product',
      price: parseFloat(item.ItemAttributes.ListPrice?.Amount || 0) / 100,
      image: item.LargeImage?.URL || 'https://via.placeholder.com/250x200?text=No+Image',
      description: item.ItemAttributes.Feature?.join(' ') || item.ItemAttributes.Title,
      rating: parseFloat(item.CustomerReviews?.AverageRating || 0),
      reviews: parseInt(item.CustomerReviews?.TotalReviews || 0),
      category: item.ItemAttributes.ProductGroup || 'General',
      url: item.DetailPageURL,
      source: 'Amazon',
    }));
  } catch (error) {
    console.error('Amazon API Error:', error.message);
    return [];
  }
}

/**
 * Get product details from Amazon
 * @param {string} asin - Amazon ASIN (product ID)
 */
async function getAmazonProductDetails(asin) {
  try {
    const result = await client.itemLookup({
      itemId: asin,
      responseGroup: 'Large',
    }).then(items => items[0]);

    return {
      id: result.ASIN,
      title: result.ItemAttributes.Title || 'Unknown Product',
      price: parseFloat(result.ItemAttributes.ListPrice?.Amount || 0) / 100,
      image: result.LargeImage?.URL || 'https://via.placeholder.com/250x200?text=No+Image',
      description: result.ItemAttributes.Feature?.join('\n') || result.ItemAttributes.Title,
      rating: parseFloat(result.CustomerReviews?.AverageRating || 0),
      reviews: parseInt(result.CustomerReviews?.TotalReviews || 0),
      category: result.ItemAttributes.ProductGroup || 'General',
      url: result.DetailPageURL,
      source: 'Amazon',
      brand: result.ItemAttributes.Brand || 'Unknown',
      binding: result.ItemAttributes.Binding || 'N/A',
    };
  } catch (error) {
    console.error('Amazon Product Details Error:', error.message);
    return null;
  }
}

module.exports = {
  searchAmazonProducts,
  getAmazonProductDetails
};

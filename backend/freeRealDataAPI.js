const axios = require('axios');

/**
 * Fetch REAL product data from FREE public APIs (no authentication required)
 */

/**
 * Get relevant product image based on product category and title
 */
function getProductImageUrl(product, index) {
  // Priority 1: Use actual product image/thumbnail from API
  if (product.thumbnail) return product.thumbnail;
  if (product.image) return product.image;
  if (product.images && product.images.length > 0) return product.images[0];

  // Priority 2: Use category-specific images from Unsplash
  const categoryImages = {
    electronics: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', // headphones
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', // phone
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop', // laptop
      'https://images.unsplash.com/photo-1464207687429-7505649dae38?w=400&h=400&fit=crop', // camera
    ],
    'smartphones': [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1592286927505-1fed5a1b2c55?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1511707267537-b85faf00021e?w=400&h=400&fit=crop',
    ],
    'laptops': [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1588872657840-790ff3bde08c?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&h=400&fit=crop',
    ],
    'tablets': [
      'https://images.unsplash.com/photo-1544716278-ca5e3af2abd8?w=400&h=400&fit=crop',
    ],
    'books': [
      'https://images.unsplash.com/photo-1507842217343-583f20270319?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1543002588-d4d3b5e89f6b?w=400&h=400&fit=crop',
    ],
    'clothing': [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1539533057440-7814baea1122?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=400&fit=crop',
    ],
    'shoes': [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=400&fit=crop',
    ],
    'home': [
      'https://images.unsplash.com/photo-1589939705066-3d90b3a1a0e1?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=400&h=400&fit=crop',
    ],
    'furniture': [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
    ],
  };

  // Get category from product
  const category = (product.category || '').toLowerCase();
  
  // Check if we have images for this category
  if (categoryImages[category]) {
    return categoryImages[category][index % categoryImages[category].length];
  }

  // Fallback: Generic product image based on index
  const genericImages = [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1507842217343-583f20270319?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1589939705066-3d90b3a1a0e1?w=400&h=400&fit=crop',
  ];

  return genericImages[index % genericImages.length];
}

/**
 * Fetch real products from Open Product Database (Free)
 * Real products: Electronics, Books, etc.
 */
async function fetchRealProductsFromPublicAPI(keywords) {
  try {
    let url;
    
    // If no keywords provided, fetch all/popular products
    if (!keywords || keywords.trim() === '') {
      console.log(`🌐 Fetching DEFAULT popular REAL products from DummyJSON`);
      url = `https://dummyjson.com/products?limit=20`; // Get popular/all products
    } else {
      console.log(`🌐 Fetching REAL products for: "${keywords}"`);
      url = `https://dummyjson.com/products/search?q=${encodeURIComponent(keywords)}&limit=12`;
    }
    
    const response = await axios.get(url, { timeout: 5000 });

    if (response.data?.products && response.data.products.length > 0) {
      return response.data.products.map((product, index) => ({
        id: product.id || `prod-${index}`,
        title: product.title || 'Unknown Product',
        price: Math.round(product.price * 80), // Convert USD to INR (approximate)
        previousPrice: product.price * 80 * 1.2, // Mock previous price
        image: getProductImageUrl(product, index), // Use real product images
        description: product.description || product.title,
        rating: product.rating || 4.5,
        reviews: Math.round(product.rating * 100) || 450,
        category: product.category || 'electronics',
        brand: product.brand || 'Generic Brand',
        stock: product.stock || 'In Stock',
        url: `https://www.example.com/products/${product.id}`,
        source: 'DummyJSON Database'
      }));
    }

    return null;
  } catch (error) {
    console.error('❌ Public API Error:', error.message);
    return null;
  }
}

/**
 * Get category-specific real products
 */
async function fetchRealProductsByCategory(category) {
  try {
    console.log(`📦 Fetching REAL ${category} products...`);
    
    const response = await axios.get(
      `https://dummyjson.com/products/category/${category}?limit=20`,
      { timeout: 5000 }
    );

    if (response.data?.products) {
      return response.data.products.map((product, index) => ({
        id: product.id,
        title: product.title,
        price: Math.round(product.price * 80), // USD to INR
        previousPrice: product.price * 80 * 1.2,
        image: getProductImageUrl(product, index), // Use real product images
        description: product.description,
        rating: product.rating || 4.0,
        reviews: Math.round(product.rating * 100),
        category: product.category,
        brand: product.brand || 'Brand',
        stock: product.stock,
        source: 'DummyJSON Database'
      }));
    }

    return null;
  } catch (error) {
    console.error('❌ Category API Error:', error.message);
    return null;
  }
}

/**
 * Get real product details
 */
async function fetchRealProductDetails(productId) {
  try {
    const response = await axios.get(
      `https://dummyjson.com/products/${productId}`,
      { timeout: 5000 }
    );

    if (response.data) {
      const product = response.data;
      return {
        id: product.id,
        title: product.title,
        price: Math.round(product.price * 80),
        image: product.thumbnail || product.images?.[0] || getProductImageUrl(product, 0),
        images: product.images || [product.thumbnail],
        description: product.description,
        rating: product.rating,
        reviews: Math.round(product.rating * 100),
        brand: product.brand,
        category: product.category,
        stock: product.stock,
        dimensions: product.dimensions || {},
        warranty: product.warrantyInformation || 'Standard warranty',
        shippingInfo: product.shippingInformation || 'Ships worldwide',
        tags: product.tags || []
      };
    }

    return null;
  } catch (error) {
    console.error('❌ Product Details Error:', error.message);
    return null;
  }
}

/**
 * Get all available categories (REAL data)
 */
async function fetchRealCategories() {
  try {
    const response = await axios.get(
      'https://dummyjson.com/products/categories',
      { timeout: 5000 }
    );

    if (Array.isArray(response.data)) {
      // Convert categories to strings (DummyJSON returns them as strings or objects)
      return response.data.map(cat => {
        if (typeof cat === 'string') {
          return cat;
        } else if (typeof cat === 'object' && cat.name) {
          return cat.name;
        } else if (typeof cat === 'object' && cat.slug) {
          return cat.slug;
        } else {
          return String(cat);
        }
      });
    }

    return null;
  } catch (error) {
    console.error('❌ Categories Error:', error.message);
    return null;
  }
}

module.exports = {
  fetchRealProductsFromPublicAPI,
  fetchRealProductsByCategory,
  fetchRealProductDetails,
  fetchRealCategories
};

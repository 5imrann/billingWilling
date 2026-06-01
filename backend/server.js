const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();
const products = require('./products');
const priceAggregator = require('./priceAggregator');
const { fetchRealProductsFromPublicAPI, fetchRealProductsByCategory, fetchRealProductDetails, fetchRealCategories } = require('./freeRealDataAPI');
const { fetchProductsWithPlatformPrices } = require('./platformPrices');
const { createRazorpayOrder, verifyRazorpaySignature, processPaymentSuccess } = require('./paymentGateway');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock database (fallback)
let allProducts = products;

console.log('🚀 Backend initialized');
console.log('🌐 REAL DATA MODE: Using FREE public APIs (DummyJSON)');
console.log('📍 No API key required - Fetching real products automatically!');

// Routes

// Get all products or search by query
app.get('/products', async (req, res) => {
    const query = req.query.q ? req.query.q.trim() : '';
    const category = req.query.category ? req.query.category.toLowerCase() : '';
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice) : Infinity;
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice) : 0;
    const sortBy = req.query.sort || 'relevance';

    let filtered = allProducts;

    // REAL DATA MODE: Fetch from public API with platform prices
    try {
        let searchQuery = query || ''; // Empty string for default products
        
        if (searchQuery) {
            console.log(`\n🔍 Searching for REAL products: "${searchQuery}"`);
        } else {
            console.log(`\n📚 Loading DEFAULT catalog with REAL products from DummyJSON`);
        }
        
        // Fetch products WITH multi-platform price comparison
        const productsWithPrices = await fetchProductsWithPlatformPrices(searchQuery);
        
        if (productsWithPrices && productsWithPrices.length > 0) {
            console.log(`✅ SUCCESS! Loaded ${productsWithPrices.length} REAL products with MULTI-PLATFORM PRICES`);
            filtered = productsWithPrices;
            // Update allProducts so the detail endpoint can find these products
            allProducts = productsWithPrices;
        } else {
            console.warn('⚠️  Real data unavailable, falling back to database');
            filtered = allProducts;
        }
    } catch (error) {
        console.error('❌ Error fetching real data with platform prices:', error.message);
        filtered = allProducts;
    }

    // Filter by category
    if (category) {
        filtered = filtered.filter(product =>
            product.category && product.category.toLowerCase() === category
        );
    }

    // Filter by price range (using the lowest platform price for comparison)
    filtered = filtered.filter(product => {
        const productPrice = product.platforms ? product.platforms[0]?.price || product.price : product.price;
        return productPrice >= minPrice && productPrice <= maxPrice;
    });

    // Sort
    switch (sortBy) {
        case 'price-low':
            filtered.sort((a, b) => {
                const priceA = a.platforms ? a.platforms[0]?.price || a.price : a.price;
                const priceB = b.platforms ? b.platforms[0]?.price || b.price : b.price;
                return priceA - priceB;
            });
            break;
        case 'price-high':
            filtered.sort((a, b) => {
                const priceA = a.platforms ? a.platforms[0]?.price || a.price : a.price;
                const priceB = b.platforms ? b.platforms[0]?.price || b.price : b.price;
                return priceB - priceA;
            });
            break;
        case 'newest':
            filtered.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
            break;
        case 'popular':
            filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        default:
            break;
    }

    res.json(filtered);
});

/** Deterministic mock price history for charts (stable across reloads). */
function buildPriceHistory(product) {
    const days = 14;
    const id = Number(product.id) || 1;
    const current = product.price;
    const history = [];
    for (let i = days; i >= 0; i--) {
        const wave = Math.sin((id + i) * 0.42) * 0.06 + Math.cos((id - i) * 0.31) * 0.04;
        const drift = (i / days) * 0.03;
        let price = Math.round(current * (1 + wave - drift) * 100) / 100;
        if (i === 0) price = current;
        const d = new Date();
        d.setDate(d.getDate() - i);
        history.push({ date: d.toISOString().slice(0, 10), price });
    }
    return history;
}

// Get single product by ID
app.get('/products/:id', async (req, res) => {
    const productId = req.params.id;
    
    // First, try to find in the currently loaded products (from recent searches)
    let product = allProducts.find(p => p.id == productId);
    
    if (product) {
        return res.json({
            ...product,
            priceHistory: buildPriceHistory(product),
        });
    }
    
    // If not found locally, fetch from DummyJSON API
    try {
        console.log(`\n📦 Fetching product detail from DummyJSON for ID: ${productId}`);
        const response = await axios.get(`https://dummyjson.com/products/${productId}`, { timeout: 5000 });
        
        if (response.data) {
            // Transform DummyJSON product to our format with platform prices
            const dummyProduct = response.data;
            const basePrice = Math.round(dummyProduct.price * 80); // USD to INR
            const platforms = require('./platformPrices').generatePlatformPrices(basePrice, dummyProduct.title, dummyProduct.id);
            
            const transformedProduct = {
                id: dummyProduct.id,
                title: dummyProduct.title,
                price: basePrice,
                previousPrice: basePrice * 1.2,
                image: dummyProduct.thumbnail || (dummyProduct.images && dummyProduct.images[0]),
                description: dummyProduct.description,
                rating: dummyProduct.rating || 4.5,
                reviews: Math.round((dummyProduct.rating || 4.5) * 100),
                category: dummyProduct.category || 'electronics',
                brand: dummyProduct.brand || 'Generic Brand',
                stock: dummyProduct.stock || 'In Stock',
                platforms: platforms,
                priceComparison: {
                    lowestPrice: platforms[0]?.price || basePrice,
                    highestPrice: platforms[platforms.length - 1]?.price || basePrice,
                    averagePrice: Math.round(platforms.reduce((a, b) => a + b.price, 0) / platforms.length),
                    bestDeal: platforms[0],
                },
                source: 'DummyJSON Database'
            };
            
            console.log(`✅ Fetched product detail: ${transformedProduct.title}`);
            return res.json({
                ...transformedProduct,
                priceHistory: buildPriceHistory(transformedProduct),
            });
        }
    } catch (error) {
        console.error('❌ Error fetching product from DummyJSON:', error.message);
    }
    
    // If still not found, return error
    res.status(404).json({ error: 'Product not found' });
});

// Get product categories (REAL data from API)
app.get('/categories', async (req, res) => {
    try {
        // Try to get REAL categories from API
        const realCategories = await fetchRealCategories();
        if (realCategories && realCategories.length > 0) {
            console.log(`✅ Fetched ${realCategories.length} REAL categories: ${realCategories.join(', ')}`);
            res.json(realCategories);
            return;
        }
    } catch (error) {
        console.warn('⚠️  Real categories unavailable, using fallback:', error.message);
    }

    // Fallback to categories from all products
    const categories = [...new Set(allProducts.map(p => p.category).filter(Boolean))];
    console.log(`📦 Using fallback categories: ${categories.join(', ')}`);
    res.json(categories);
});

// Get price range
app.get('/price-range', (req, res) => {
    const prices = allProducts.map(p => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    res.json({ min, max });
});

// Get trending products
app.get('/trending', (req, res) => {
    const trending = allProducts
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 10);
    res.json(trending);
});

// Add new product (for admin use)
app.post('/products', (req, res) => {
    const newProduct = {
        id: Math.max(...allProducts.map(p => p.id)) + 1,
        ...req.body,
        date: new Date().toISOString()
    };
    allProducts.push(newProduct);
    res.status(201).json(newProduct);
});

// Update product (for admin use)
app.put('/products/:id', (req, res) => {
    const index = allProducts.findIndex(p => p.id == req.params.id);
    if (index !== -1) {
        allProducts[index] = { ...allProducts[index], ...req.body };
        res.json(allProducts[index]);
    } else {
        res.status(404).json({ error: 'Product not found' });
    }
});

// Delete product (for admin use)
app.delete('/products/:id', (req, res) => {
    const index = allProducts.findIndex(p => p.id == req.params.id);
    if (index !== -1) {
        const deleted = allProducts.splice(index, 1);
        res.json(deleted[0]);
    } else {
        res.status(404).json({ error: 'Product not found' });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'Backend is running!' });
});

// Get products from all platforms
app.get('/platforms/search', async (req, res) => {
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    try {
        console.log(`\n📍 Fetching from all platforms for: "${query}"`);
        const results = await priceAggregator.searchMultiplePlatforms(query, 5);
        
        // Group by platform
        const byPlatform = {};
        results.forEach(product => {
            const platform = product.source || 'Unknown';
            if (!byPlatform[platform]) {
                byPlatform[platform] = [];
            }
            byPlatform[platform].push(product);
        });

        res.json({
            query: query,
            totalResults: results.length,
            platforms: byPlatform,
            allProducts: results,
        });
    } catch (error) {
        console.error('Multi-platform search error:', error.message);
        res.status(500).json({ error: 'Search failed', message: error.message });
    }
});

// Get available platforms
app.get('/platforms', (req, res) => {
    res.json({
        platforms: [
            {
                name: 'Amazon',
                id: 'amazon',
                color: '#FF9900',
                icon: '🛒',
            },
            {
                name: 'Flipkart',
                id: 'flipkart',
                color: '#1f42cc',
                icon: '📦',
            },
            {
                name: 'OLX',
                id: 'olx',
                color: '#E8AA22',
                icon: '🏪',
            },
            {
                name: 'Meesho',
                id: 'meesho',
                color: '#E81D84',
                icon: '👜',
            },
            {
                name: 'Snapdeal',
                id: 'snapdeal',
                color: '#FFC220',
                icon: '⚡',
            },
        ],
    });
});

// ===== PAYMENT GATEWAY ENDPOINTS =====

// Create Razorpay Order
app.post('/payments/create-order', async (req, res) => {
    try {
        const { amount, productId, productName, userEmail } = req.body;

        if (!amount || !productId || !productName || !userEmail) {
            return res.status(400).json({ 
                error: 'Missing required fields: amount, productId, productName, userEmail' 
            });
        }

        const order = await createRazorpayOrder(amount, productName, productId, userEmail);
        
        if (!order) {
            return res.status(500).json({ error: 'Failed to create order' });
        }

        res.json({
            success: true,
            order: order,
            razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'demo_key'
        });
    } catch (error) {
        console.error('❌ Order creation error:', error);
        res.status(500).json({ error: 'Failed to create order', message: error.message });
    }
});

// Verify Payment
app.post('/payments/verify', (req, res) => {
    try {
        const { orderId, paymentId, signature, amount, email, productId, productName } = req.body;

        if (!orderId || !paymentId || !signature) {
            return res.status(400).json({ 
                error: 'Missing required fields: orderId, paymentId, signature' 
            });
        }

        // Verify signature
        const isValid = verifyRazorpaySignature(orderId, paymentId, signature);

        if (!isValid) {
            return res.status(400).json({ 
                error: 'Payment verification failed',
                success: false 
            });
        }

        // Process payment
        const transaction = processPaymentSuccess({
            paymentId,
            orderId,
            amount,
            email,
            productId,
            productName,
            method: 'razorpay'
        });

        res.json({
            success: true,
            message: 'Payment verified successfully',
            transaction: transaction
        });
    } catch (error) {
        console.error('❌ Payment verification error:', error);
        res.status(500).json({ 
            error: 'Payment verification failed',
            message: error.message,
            success: false 
        });
    }
});

// Get Payment Status
app.get('/payments/status/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;
        
        // In production, fetch from database
        // For now, return mock status
        res.json({
            orderId: orderId,
            status: 'success',
            message: 'Order found'
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch payment status' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 BillingWilling Backend running on http://localhost:${PORT}`);
    console.log(`📊 Total products: ${allProducts.length}`);
    console.log(`💳 Payment Gateway: Razorpay`);
});

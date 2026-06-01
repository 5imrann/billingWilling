# 🛒 BillingWilling API Documentation

## Multi-Platform Price Aggregation Backend

This backend fetches and aggregates product data from multiple e-commerce platforms.

---

## **Available Platforms**

```
✅ Amazon (Requires API Key)
✅ Flipkart (Demo Data)
✅ OLX (Demo Data)
✅ Meesho (Demo Data)
✅ Snapdeal (Demo Data)
```

---

## **API Endpoints**

### **1. Search Products**
```http
GET /products?q=iphone
```

**Parameters:**
- `q` - Search query (required)
- `category` - Filter by category (optional)
- `minPrice` - Minimum price (optional)
- `maxPrice` - Maximum price (optional)
- `sort` - Sort by: `relevance`, `price-low`, `price-high`, `newest`, `popular` (optional)

**Example:**
```bash
curl "http://localhost:5000/products?q=laptop&sort=price-low&maxPrice=50000"
```

**Response:**
```json
[
  {
    "id": "amazon_B0ABCD1234",
    "title": "Apple MacBook Pro 16",
    "price": 285000,
    "image": "https://...",
    "rating": 4.8,
    "reviews": 234,
    "source": "Amazon",
    "category": "electronics"
  },
  ...
]
```

---

### **2. Multi-Platform Search**
```http
GET /platforms/search?q=iphone
```

Fetches the same product from ALL platforms and returns results grouped by platform.

**Example:**
```bash
curl "http://localhost:5000/platforms/search?q=iphone"
```

**Response:**
```json
{
  "query": "iphone",
  "totalResults": 5,
  "platforms": {
    "Amazon": [
      {
        "id": "amazon_ASIN123",
        "title": "Apple iPhone 15 Pro",
        "price": 114999,
        "source": "Amazon",
        "url": "https://amazon.in/..."
      }
    ],
    "Flipkart": [
      {
        "id": "fk-1",
        "title": "Apple iPhone 15 Pro - Flipkart Premium",
        "price": 109999,
        "source": "Flipkart",
        "url": "https://flipkart.com/..."
      }
    ],
    "OLX": [...],
    "Meesho": [...],
    "Snapdeal": [...]
  },
  "allProducts": [...]
}
```

---

### **3. Get All Platforms**
```http
GET /platforms
```

Get list of all available platforms with details.

**Response:**
```json
{
  "platforms": [
    {
      "name": "Amazon",
      "id": "amazon",
      "color": "#FF9900",
      "icon": "🛒"
    },
    {
      "name": "Flipkart",
      "id": "flipkart",
      "color": "#1f42cc",
      "icon": "📦"
    },
    ...
  ]
}
```

---

### **4. Get Single Product**
```http
GET /products/:id
```

Get detailed information about a product including price history.

**Example:**
```bash
curl "http://localhost:5000/products/1"
```

---

### **5. Get Price Range**
```http
GET /price-range
```

Get minimum and maximum prices across all products.

---

### **6. Get Categories**
```http
GET /categories
```

Get list of all product categories.

---

### **7. Get Trending Products**
```http
GET /trending
```

Get top 10 trending products sorted by rating.

---

## **Data Flow**

```
User Search
    ↓
Frontend sends: GET /products?q=laptop
    ↓
Backend (server.js)
    ├─ Check if it's a simple search → Use dummy products
    └─ If enabled → searchMultiplePlatforms()
         ├─ Fetch from Amazon (if API key configured)
         ├─ Fetch from Flipkart (demo data)
         ├─ Fetch from OLX (demo data)
         ├─ Fetch from Meesho (demo data)
         └─ Fetch from Snapdeal (demo data)
    ↓
Aggregate Results
    ├─ Deduplicate products
    ├─ Add platform URLs
    └─ Sort by relevance
    ↓
Return to Frontend
```

---

## **Configuration**

### **Using Amazon Product Advertising API**

1. Get your credentials from: https://affiliate-program.amazon.com/
2. Update `.env`:
```env
AMAZON_ACCESS_KEY_ID=your_key
AMAZON_SECRET_ACCESS_KEY=your_secret
AMAZON_PARTNER_TAG=your_tag
AMAZON_REGION=IN
```

### **Using RapidAPI for Real-Time Prices**

1. Get API key from: https://rapidapi.com/
2. Update `.env`:
```env
RAPIDAPI_KEY=your_rapidapi_key
```

---

## **Real Data Sources**

Currently implemented:
- ✅ **Dummy Data** - 20 sample products (no API required)

Optional integrations:
- 🔗 **Amazon Product Advertising API** - Real Amazon prices
- 🔗 **RapidAPI** - Multiple marketplace data
- 🔗 **Puppeteer/Playwright** - Web scraping (advanced)

---

## **Running the Backend**

```bash
# Development with auto-reload
cd backend
npm run dev

# Production
npm start
```

Server runs on: `http://localhost:5000`

---

## **Error Handling**

If a platform is unavailable:
- ✅ Automatically falls back to other platforms
- ✅ Returns dummy data if all APIs fail
- ✅ Logs detailed error messages to console

---

## **Example Usage in Frontend**

```javascript
// Simple product search
const response = await fetch('http://localhost:5000/products?q=laptop');
const products = await response.json();

// Multi-platform comparison
const platformResponse = await fetch('http://localhost:5000/platforms/search?q=iphone');
const comparison = await platformResponse.json();
console.log(comparison.platforms); // {Amazon: [...], Flipkart: [...], ...}
```

---

## **Testing**

### Get all products:
```bash
curl http://localhost:5000/products
```

### Search for products:
```bash
curl "http://localhost:5000/products?q=iphone&sort=price-low"
```

### Multi-platform search:
```bash
curl "http://localhost:5000/platforms/search?q=laptop"
```

### Get platforms:
```bash
curl http://localhost:5000/platforms
```

---

**Backend Status:** ✅ Ready for multi-platform price aggregation!

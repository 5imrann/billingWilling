# BillingWilling Backend

Node.js/Express backend API for the BillingWilling price tracking application.

## Setup

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start          # Production mode
npm run dev        # Development mode with auto-reload
```

The server will run on `http://localhost:5000`

## API Endpoints

### Get Products
**GET** `/products`

Query parameters:
- `q` - Search query (searches title and description)
- `category` - Filter by category (electronics, clothing, books, home)
- `maxPrice` - Maximum price filter
- `sort` - Sort option (relevance, price-low, price-high, newest, popular)

Example:
```
GET /products?q=iphone&sort=price-low
GET /products?category=electronics&maxPrice=500
```

### Get Single Product
**GET** `/products/:id`

### Get Categories
**GET** `/categories`

Returns all available product categories.

### Get Price Range
**GET** `/price-range`

Returns minimum and maximum prices available.

### Get Trending Products
**GET** `/trending`

Returns top 10 highest-rated products.

### Create Product (Admin)
**POST** `/products`

Request body:
```json
{
  "title": "Product Name",
  "price": 99.99,
  "category": "electronics",
  "image": "image-url",
  "description": "Product description",
  "rating": 4.5,
  "reviews": 100
}
```

### Update Product (Admin)
**PUT** `/products/:id`

### Delete Product (Admin)
**DELETE** `/products/:id`

### Health Check
**GET** `/health`

Returns server status.

## Features

- ✅ Full CRUD operations for products
- ✅ Search functionality with multiple filters
- ✅ Sorting by various criteria
- ✅ Category filtering
- ✅ Price range filtering
- ✅ CORS enabled for frontend communication
- ✅ Mock product database with 20+ products

## Mock Data

The backend comes with 20 pre-loaded products across categories:
- Electronics (phones, laptops, headphones, gaming)
- Clothing (shoes, jackets)
- Books (bestsellers, classics)
- Home & Garden (furniture, appliances)

All products include:
- Title, price, category
- Product images (from Unsplash)
- Rating and review count
- Description
- Creation date

## Environment Variables

See `.env` file:
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

## Technologies

- Express.js - Web framework
- CORS - Cross-origin resource sharing
- Dotenv - Environment configuration
- Nodemon - Development auto-reload

## Future Enhancements

- MongoDB database integration
- User authentication
- Price tracking and alerts
- Wishlist persistence
- Admin dashboard

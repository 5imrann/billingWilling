# BillingWilling - Price Tracking Web Application

A modern, full-stack price tracking application that helps users find the best deals on products across multiple categories.

## 📁 Project Structure

```
billingwilling/
├── frontend/                 # React-based web UI
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── package.json
├── backend/                  # Node.js/Express API
│   ├── server.js
│   ├── products.js
│   ├── package.json
│   ├── .env
│   └── README.md
└── package.json             # Root package.json
```

## 🚀 Quick Start

### Option 1: Install and run everything at once

```bash
# Install all dependencies
npm run install:all

# Start backend and frontend together (Windows PowerShell)
npm run dev:all
```

### Option 2: Install and run separately

#### Install Dependencies:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

#### Run Backend:
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

#### Run Frontend:
```bash
cd frontend
npx http-server -p 8000 -o
# Opens on http://localhost:8000
```

## 📋 Features

### Frontend
- 🎨 Modern, responsive UI with gradient design
- 🔍 Advanced product search with real-time filtering
- 📊 Price statistics dashboard
- ❤️ Wishlist functionality with localStorage persistence
- 🔄 Product comparison (up to 4 items)
- 🛒 Add to cart functionality
- 💳 Product detail modals
- 📱 Fully mobile-responsive design

### Backend
- ✅ RESTful API with Express.js
- 🔍 Full-text search across products
- 🏷️ Category filtering
- 💰 Price range filtering
- 📈 Multiple sorting options
- 📊 Product statistics endpoints
- 🛡️ CORS enabled for secure frontend communication
- 📦  20+ mock products pre-loaded

## 🔌 API Endpoints

### Products
- `GET /products` - Get all products with optional filters
- `GET /products/:id` - Get single product
- `GET /categories` - Get all categories
- `GET /price-range` - Get min/max prices
- `GET /trending` - Get top-rated products
- `POST /products` - Create product (admin)
- `PUT /products/:id` - Update product (admin)
- `DELETE /products/:id` - Delete product (admin)

### Status
- `GET /health` - Check backend health

## 🎯 Usage

### Searching Products
```
GET /products?q=iphone
GET /products?category=electronics&maxPrice=500
GET /products?sort=price-low
```

### Filtering & Sorting Options
- **Categories**: electronics, clothing, books, home
- **Sort**: relevance, price-low, price-high, newest, popular
- **Max Price**: Any numeric value

## 🗂️ Mock Data

The backend includes 20 sample products:
- **Electronics**: iPhones, Samsung phones, headphones, laptops, tablets, gaming consoles
- **Clothing**: Nike, Adidas, Puma, North Face shoes and jackets
- **Books**: Bestsellers, classics, and self-help titles
- **Home & Garden**: Furniture, appliances, smart home devices

## 🔧 Technologies

### Frontend
- HTML5
- CSS3 (with gradients, grid, flexbox)
- Vanilla JavaScript (ES6+)
- LocalStorage API

### Backend
- Node.js
- Express.js
- CORS
- Dotenv

## 📝 Environment Variables

**Backend (.env)**
```
PORT=5000
NODE_ENV=development
```

## 🎮 How to Use the Application

1. **Search Products**
   - Type in the search box to find products
   - Use filters to narrow down results by category or price

2. **View Details**
   - Click on any product card to see detailed information
   - View ratings, reviews, and full descriptions

3. **Wishlist**
   - Click the heart icon to save products
   - Access your wishlist from the navigation

4. **Compare Products**
   - Select up to 4 products to compare
   - View side-by-side comparison of prices and ratings

5. **Add to Cart**
   - Click "Add to Cart" in the product detail modal
   - (Future: implement full cart and checkout)

## 🚢 Deployment

### Frontend Deployment
- Can be deployed to Netlify, Vercel, GitHub Pages, or any static hosting
- No build step required (uses vanilla JavaScript)

### Backend Deployment
- Deploy to Heroku, AWS Lambda, DigitalOcean, or any Node.js hosting
- Update `API_URL` in frontend/script.js if deploying to different servers

## 🔐 Security Notes

- Currently uses mock data
- Implement authentication for admin endpoints
- Add rate limiting for production
- Validate all user inputs
- Use HTTPS for production deployment

## 📈 Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] User authentication and accounts
- [ ] Price history tracking
- [ ] Price drop alerts via email
- [ ] Admin dashboard
- [ ] User reviews and ratings
- [ ] Shopping cart and checkout
- [ ] Payment integration
- [ ] Mobile app (React Native)
- [ ] Web scraping for real price data

## 👨‍💻 Development

### Backend Development
```bash
cd backend
npm run dev          # Auto-reload on file changes
```

### Frontend Development
- Edit `style.css` for styling
- Edit `script.js` for functionality
- Changes reflect immediately in browser

### Adding New Products
Add to `backend/products.js`:
```javascript
{
    id: 21,
    title: 'Product Name',
    price: 99.99,
    category: 'electronics',
    image: 'image-url',
    description: 'Product description',
    rating: 4.5,
    reviews: 100,
    date: '2024-05-18'
}
```

## 📄 License

MIT License - Feel free to use for personal or commercial projects

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

---

**Happy price tracking! 💰**

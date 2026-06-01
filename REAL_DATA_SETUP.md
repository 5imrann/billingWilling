# 🌐 Switching to Real Product Data

This guide shows you how to fetch **real product data** from Amazon and Flipkart instead of using dummy data.

## Current Status

Currently, the app uses **hardcoded dummy data**. To use **REAL DATA**, you need to configure an API key.

---

## ⚡ Quick Setup (5 minutes)

### Step 1: Get RapidAPI Key (FREE)

1. Go to: **https://rapidapi.com**
2. Sign up for a FREE account
3. Search for: **"real-time-amazon-data"**
4. Click on **"Subscribe to Free"** (no credit card required)
5. Copy your **API Key** from the dashboard

### Step 2: Update Backend .env File

Open `backend/.env` and replace:

```env
RAPIDAPI_KEY=your_rapidapi_key_here
```

With your actual API key:

```env
RAPIDAPI_KEY=sk-abcd1234efgh5678ijkl9012mnop3456
```

### Step 3: Restart Backend

Kill the current backend server and run:

```bash
cd backend
npm run dev
```

---

## 🔄 How It Works

### Before (Dummy Data):
```
User Search "iPhone" 
    → Backend searches hardcoded products.js 
    → Returns 2-3 dummy products
```

### After (Real Data):
```
User Search "iPhone" 
    → Backend calls Amazon API via RapidAPI
    → Fetches REAL products from Amazon
    → Returns live prices, ratings, and reviews ✨
    → Falls back to dummy data if API fails
```

---

## 📊 Real Data Features

When configured, you'll get:

✅ **Real Product Titles** (from actual Amazon listings)  
✅ **Live Prices** (updated in real-time)  
✅ **Actual Ratings** (from customer reviews)  
✅ **Real Images** (product photos)  
✅ **Multiple Platforms** (Amazon, Flipkart)  
✅ **Availability Status** (in stock/out of stock)  

---

## 🧪 Test Real Data

1. Search for a product like **"iPhone 15"** or **"MacBook Pro"**
2. You'll see real Amazon prices and products
3. Console shows:
   ```
   ✅ Got 10 REAL products from online sources
   ```

Without API key, console shows:
```
⚠️  No RapidAPI key configured - Using dummy data
```

---

## ❓ FAQ

**Q: Is RapidAPI free?**  
A: Yes! The free tier gives 100 requests/month, perfect for testing.

**Q: What if API fails?**  
A: App automatically falls back to dummy data.

**Q: How do I get more requests?**  
A: Upgrade to paid tier on RapidAPI (starts at ~$5/month for 1000 requests).

**Q: Can I use other APIs?**  
A: Yes! The code supports:
- Amazon Product Advertising API
- Flipkart RapidAPI  
- Custom implementations

---

## 🔗 Useful Links

- RapidAPI: https://rapidapi.com
- Real-time Amazon Data API: https://rapidapi.com/apigeek/api/real-time-amazon-data
- Flipkart API: https://rapidapi.com/apidojo/api/flipkart-unofficial

---

## 🐛 Troubleshooting

**Issue: Still showing dummy data after updating .env**

Solution:
1. Make sure you restarted the backend: `npm run dev`
2. Check that API key is correct (no spaces)
3. Check backend console for error messages
4. Make sure RapidAPI subscription is active

**Issue: "API Error" in console**

Solution:
1. Verify API key is correct
2. Check RapidAPI dashboard for remaining requests
3. Try a different search term

---

## 📝 Next Steps

1. ✅ Get RapidAPI key
2. ✅ Update `backend/.env`
3. ✅ Restart backend
4. ✅ Search for products and see REAL data!

Enjoy live product data! 🎉

const crypto = require('crypto');

/**
 * Generate Razorpay Order
 * Razorpay is ideal for India - no monthly fees, only per-transaction
 */
async function createRazorpayOrder(amount, productName, productId, userEmail) {
  try {
    // In production, you would use the Razorpay SDK
    // const Razorpay = require('razorpay');
    // const razorpay = new Razorpay({
    //   key_id: process.env.RAZORPAY_KEY_ID,
    //   key_secret: process.env.RAZORPAY_KEY_SECRET
    // });
    
    // For demo purposes, we'll create a mock order structure
    // In production, call: await razorpay.orders.create({...})
    
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const order = {
      id: orderId,
      amount: Math.round(amount * 100), // Amount in paise (smallest unit)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        productName: productName,
        productId: productId,
        email: userEmail
      },
      created_at: new Date().toISOString(),
      status: 'created'
    };

    console.log(`✅ Order created: ${orderId} for ${productName} (₹${amount})`);
    return order;
  } catch (error) {
    console.error('❌ Error creating Razorpay order:', error.message);
    return null;
  }
}

/**
 * Verify Razorpay Payment Signature
 */
function verifyRazorpaySignature(orderId, paymentId, signature) {
  try {
    // Create expected signature
    const text = `${orderId}|${paymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    // Verify
    const isValid = expectedSignature === signature;
    
    if (isValid) {
      console.log(`✅ Payment verified: ${paymentId}`);
    } else {
      console.warn(`⚠️  Payment signature mismatch for: ${paymentId}`);
    }
    
    return isValid;
  } catch (error) {
    console.error('❌ Signature verification error:', error.message);
    return false;
  }
}

/**
 * Process Payment Success
 */
function processPaymentSuccess(paymentData) {
  try {
    const transaction = {
      id: paymentData.paymentId,
      orderId: paymentData.orderId,
      amount: paymentData.amount,
      currency: 'INR',
      status: 'success',
      method: paymentData.method || 'razorpay',
      email: paymentData.email,
      productId: paymentData.productId,
      productName: paymentData.productName,
      timestamp: new Date().toISOString(),
      receiptUrl: `https://dashboard.razorpay.com/app/receipts/${paymentData.paymentId}`
    };

    console.log(`💰 Payment successful: ₹${transaction.amount} from ${transaction.email}`);
    return transaction;
  } catch (error) {
    console.error('❌ Payment processing error:', error.message);
    return null;
  }
}

module.exports = {
  createRazorpayOrder,
  verifyRazorpaySignature,
  processPaymentSuccess,
};

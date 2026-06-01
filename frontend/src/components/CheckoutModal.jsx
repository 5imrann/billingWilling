import React, { useState } from 'react';

export default function CheckoutModal({ product, isOpen, onClose, onPaymentSuccess }) {
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    fullName: '',
    address: '',
    city: '',
    pincode: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  if (!isOpen || !product) return null;

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const platformPrice = product.platforms ? product.platforms[0]?.price || product.price : product.price;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePayment = async () => {
    // Validate form
    if (!formData.email || !formData.phone || !formData.fullName || !formData.address || !formData.city || !formData.pincode) {
      alert('Please fill all fields');
      return;
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      alert('Please enter a valid email');
      return;
    }

    // Validate phone
    if (!/^\d{10}$/.test(formData.phone)) {
      alert('Please enter a valid 10-digit phone number');
      return;
    }

    setIsProcessing(true);
    setPaymentStatus(null);

    try {
      // Step 1: Create order on backend
      const orderResponse = await fetch(`${API_URL}/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: platformPrice,
          productId: product.id,
          productName: product.title,
          userEmail: formData.email,
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        setPaymentStatus({ error: orderData.error || 'Failed to create order' });
        setIsProcessing(false);
        return;
      }

      // Step 2: Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        // Step 3: Open Razorpay payment gateway
        const options = {
          key: orderData.razorpayKeyId,
          amount: orderData.order.amount,
          currency: 'INR',
          name: 'BillingWilling',
          description: product.title,
          order_id: orderData.order.id,
          handler: async function (response) {
            // Step 4: Verify payment on backend
            const verifyResponse = await fetch(`${API_URL}/payments/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: orderData.order.id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                amount: platformPrice,
                email: formData.email,
                productId: product.id,
                productName: product.title,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (verifyData.success) {
              setPaymentStatus({
                success: true,
                message: 'Payment successful!',
                orderId: orderData.order.id,
                transaction: verifyData.transaction,
              });
              
              // Call success callback
              if (onPaymentSuccess) {
                onPaymentSuccess(verifyData.transaction);
              }

              // Close modal after 3 seconds
              setTimeout(() => {
                onClose();
              }, 3000);
            } else {
              setPaymentStatus({
                error: verifyData.error || 'Payment verification failed',
              });
            }

            setIsProcessing(false);
          },
          prefill: {
            email: formData.email,
            contact: formData.phone,
            name: formData.fullName,
          },
          theme: {
            color: '#6366f1',
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        setIsProcessing(false);
      };
      document.body.appendChild(script);
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus({ error: 'Payment processing failed. Try again.' });
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Checkout</h2>
          <button
            onClick={onClose}
            className="text-gray-500 transition hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        {/* Payment Status */}
        {paymentStatus && (
          <div
            className={`mb-6 rounded-lg p-4 ${
              paymentStatus.success
                ? 'border-2 border-green-200 bg-green-50'
                : 'border-2 border-red-200 bg-red-50'
            }`}
          >
            <p className={`font-semibold ${paymentStatus.success ? 'text-green-700' : 'text-red-700'}`}>
              {paymentStatus.success ? '✅ ' : '❌ '}
              {paymentStatus.message || paymentStatus.error}
            </p>
            {paymentStatus.transaction && (
              <p className="mt-2 text-sm text-gray-600">
                Transaction ID: {paymentStatus.transaction.id}
              </p>
            )}
          </div>
        )}

        {/* Product Summary */}
        <div className="mb-6 rounded-lg bg-gradient-to-r from-indigo-50 to-purple-50 p-4">
          <div className="flex items-center gap-4">
            <img
              src={product.image || 'https://via.placeholder.com/80'}
              alt={product.title}
              className="h-20 w-20 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{product.title}</h3>
              <p className="text-sm text-gray-600">{product.category}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-indigo-600">₹{platformPrice.toLocaleString('en-IN')}</p>
              {product.previousPrice && (
                <p className="text-sm text-gray-500 line-through">₹{product.previousPrice.toLocaleString('en-IN')}</p>
              )}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              placeholder="Your full name"
              className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-4 py-2 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="your@email.com"
              className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-4 py-2 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Phone Number *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="10-digit phone number"
              maxLength="10"
              pattern="\d{10}"
              className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-4 py-2 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Address *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Street address"
              rows="2"
              className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-4 py-2 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">City *</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="City"
                className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-4 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">PIN Code *</label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                placeholder="6-digit PIN"
                maxLength="6"
                pattern="\d{6}"
                className="mt-1 block w-full rounded-lg border-2 border-gray-200 px-4 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Price Summary */}
        <div className="mb-6 border-t border-gray-200 pt-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>₹{platformPrice.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Delivery Charge</span>
              <span className="text-green-600 font-semibold">FREE</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-lg font-bold">
              <span>Total</span>
              <span className="text-indigo-600">₹{platformPrice.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            disabled={isProcessing || paymentStatus?.success}
            className="flex-1 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-semibold text-white transition hover:shadow-lg disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : `Pay ₹${platformPrice.toLocaleString('en-IN')}`}
          </button>
        </div>

        {/* Info */}
        <p className="mt-4 text-center text-xs text-gray-500">
          💳 Secure payment powered by Razorpay | Your information is encrypted
        </p>
      </div>
    </div>
  );
}

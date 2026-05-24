'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { Loader2, Coins } from 'lucide-react';

interface TipButtonProps {
  amount: number;
  roomId: string;
  onSuccess?: () => void;
  disabled?: boolean;
}

// Custom declaration for window.Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const TipButton: React.FC<TipButtonProps> = ({
  amount,
  roomId,
  onSuccess,
  disabled,
}) => {
  const [loading, setLoading] = useState(false);

  const handleTip = async () => {
    if (loading || disabled) return;

    setLoading(true);
    try {
      // 1. Load Razorpay script
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert('Razorpay SDK failed to load. Are you offline?');
        setLoading(false);
        return;
      }

      // 2. Call backend to create Razorpay Order
      const response = await api.post('/tips/order', {
        amount,
        room_id: roomId,
      });

      const { order_id, key_id, currency, amount: orderAmount } = response.data;

      // 3. Configure Razorpay checkout options
      const options = {
        key: key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amount: orderAmount,
        currency: currency || 'INR',
        name: 'Zypit Live',
        description: `Tipping Streamer in Room ${roomId}`,
        order_id: order_id,
        handler: async function (paymentResponse: any) {
          try {
            // Verify payment on the server
            await api.post('/tips/verify', {
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            if (onSuccess) {
              onSuccess();
            }
          } catch (verifyError) {
            console.error('Payment verification failed:', verifyError);
            alert('Payment verification failed, but your payment was processed. Please check with support.');
          }
        },
        theme: {
          color: '#f59e0b', // Brand Amber
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err: any) {
      console.error('Failed to initialize tip:', err);
      alert(err.response?.data?.error || 'Tip initialization failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleTip}
      disabled={loading || disabled}
      className="flex items-center justify-center gap-1.5 px-3 py-2 border border-zinc-800 rounded-lg text-xs font-semibold text-text-primary bg-zinc-900/50 hover:bg-zinc-800 transition disabled:opacity-40 select-none cursor-pointer"
    >
      {loading ? (
        <Loader2 className="animate-spin h-3.5 w-3.5" />
      ) : (
        <Coins size={14} className="text-brand-amber" />
      )}
      <span>₹{amount}</span>
    </button>
  );
};
export default TipButton;

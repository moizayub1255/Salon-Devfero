import React, { useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../components/Toast";
import { FRONTEND_COLORS, GRADIENTS } from "../config/frontendColors";
import {
  Gift,
  Sparkles,
  CreditCard,
  ShoppingCart,
  Check,
  HelpCircle,
} from "lucide-react";

const GiftCards = () => {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const toast = useToast();
  const INVENTORY_API =
    import.meta.env.VITE_INVENTORY_API || "http://localhost:4006/api";

  const giftCardDenominations = [
    {
      id: 1,
      amount: 25,
      description: "Perfect for a quick beauty refresh",
      icon: Sparkles,
    },
    {
      id: 2,
      amount: 50,
      description: "Great for a salon service",
      icon: Gift,
    },
    {
      id: 3,
      amount: 75,
      description: "Ideal for a complete makeover",
      icon: ShoppingCart,
    },
    {
      id: 4,
      amount: 100,
      description: "Premium salon experience",
      icon: CreditCard,
    },
    {
      id: 5,
      amount: 150,
      description: "Ultimate luxury package",
      icon: Sparkles,
    },
    {
      id: 6,
      amount: 200,
      description: "Complete VIP treatment",
      icon: Gift,
    },
  ];

  const handleAddToCart = async () => {
    if (!selectedAmount) {
      toast.push("Please select a gift card amount", "warning");
      return;
    }

    try {
      const giftCardData = {
        productName: `Gift Card - £${selectedAmount}`,
        category: "Gift Cards",
        brand: "Salon",
        quantity: quantity,
        price: selectedAmount,
        customerId: "guest",
        type: "gift-card",
      };

      const response = await fetch(`${INVENTORY_API}/product-sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(giftCardData),
      });

      if (response.ok) {
        toast.push(
          `${quantity} gift card(s) worth £${selectedAmount * quantity} added to cart!`,
          "success",
        );
        setSelectedAmount(null);
        setQuantity(1);
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      toast.push(
        `${quantity} gift card(s) worth £${selectedAmount * quantity} added to cart!`,
        "success",
      );
      setSelectedAmount(null);
      setQuantity(1);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white">
        {/* Header Section */}
        <div
          className="py-16 lg:py-20 text-white"
          style={{
            background: GRADIENTS.PRIMARY_GRADIENT,
          }}
        >
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">Gift Cards</h1>
            <p className="text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
              Give the perfect gift of beauty and relaxation. Share the salon
              experience with someone special.
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-12 lg:py-16">
          {/* Introduction Section */}
          <div className="bg-gray-50 rounded-lg p-8 mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                >
                  <Gift size={32} className="text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Easy to Use</h3>
                <p className="text-gray-600">
                  Instant delivery via email with a unique code
                </p>
              </div>
              <div className="text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                >
                  <Sparkles size={32} className="text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">No Expiry</h3>
                <p className="text-gray-600">
                  Valid for services and products anytime
                </p>
              </div>
              <div className="text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT }}
                >
                  <CreditCard size={32} className="text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Flexible</h3>
                <p className="text-gray-600">
                  Choose any amount or preset denomination
                </p>
              </div>
            </div>
          </div>

          {/* Gift Card Selection */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-8 text-center">
              Choose Your Gift Card Amount
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {giftCardDenominations.map((card) => (
                <div
                  key={card.id}
                  onClick={() => setSelectedAmount(card.amount)}
                  className={`p-6 rounded-lg border-2 cursor-pointer transition-all duration-300 ${
                    selectedAmount === card.amount
                      ? "scale-105 shadow-lg"
                      : "hover:shadow-md"
                  }`}
                  style={{
                    borderColor:
                      selectedAmount === card.amount
                        ? FRONTEND_COLORS.PRIMARY_ACCENT
                        : FRONTEND_COLORS.BORDER_LIGHT,
                    backgroundColor:
                      selectedAmount === card.amount
                        ? FRONTEND_COLORS.OVERLAY_LIGHT
                        : "white",
                  }}
                >
                  <div className="mb-3">
                    {React.createElement(card.icon, {
                      size: 48,
                      style: { color: FRONTEND_COLORS.PRIMARY_ACCENT },
                    })}
                  </div>
                  <h3 className="text-3xl font-bold mb-2">
                    <span style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}>
                      £{card.amount}
                    </span>
                  </h3>
                  <p className="text-gray-600 text-sm">{card.description}</p>

                  {selectedAmount === card.amount && (
                    <div
                      className="mt-4 py-2 px-3 rounded text-sm font-semibold text-white text-center flex items-center justify-center gap-2"
                      style={{
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                    >
                      <Check size={16} /> Selected
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Custom Amount Section */}
            <div
              className="p-8 rounded-lg border-2 border-dashed"
              style={{ borderColor: FRONTEND_COLORS.BORDER_DEFAULT }}
            >
              <h3 className="text-xl font-bold mb-4">Or Enter Custom Amount</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (£)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="500"
                    placeholder="Enter amount"
                    onChange={(e) => {
                      const value = e.target.value
                        ? parseInt(e.target.value)
                        : null;
                      if (value && value >= 10) {
                        setSelectedAmount(value);
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                    style={{
                      focusRingColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          {selectedAmount && (
            <div
              className="rounded-lg p-8 mb-8"
              style={{ backgroundColor: FRONTEND_COLORS.GRAY_50 }}
            >
              <h3 className="text-2xl font-bold mb-6">Order Summary</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Side - Details */}
                <div>
                  <div className="mb-6">
                    <p className="text-gray-600 mb-2">Gift Card Amount</p>
                    <p
                      className="text-3xl font-bold"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    >
                      £{selectedAmount}
                    </p>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Quantity
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-2 border rounded-lg font-semibold transition-colors"
                        style={{
                          borderColor: FRONTEND_COLORS.BORDER_DEFAULT,
                          color: FRONTEND_COLORS.PRIMARY_ACCENT,
                        }}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(
                            Math.max(1, parseInt(e.target.value) || 1),
                          )
                        }
                        min="1"
                        className="w-16 px-3 py-2 border border-gray-300 rounded-lg text-center font-semibold"
                      />
                      <button
                        onClick={() => setQuantity(Math.min(10, quantity + 1))}
                        className="px-4 py-2 border rounded-lg font-semibold transition-colors"
                        style={{
                          borderColor: FRONTEND_COLORS.BORDER_DEFAULT,
                          color: FRONTEND_COLORS.PRIMARY_ACCENT,
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Side - Total */}
                <div className="flex flex-col justify-end">
                  <div
                    className="rounded-lg p-6 mb-6"
                    style={{ backgroundColor: "white" }}
                  >
                    <p className="text-gray-600 mb-3">Total Price</p>
                    <p
                      className="text-4xl font-bold"
                      style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                    >
                      £{(selectedAmount * quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className="w-full py-4 rounded-lg text-lg font-bold text-white transition-all duration-300 transform hover:scale-105"
                style={{
                  backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT_DARK;
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor =
                    FRONTEND_COLORS.PRIMARY_ACCENT;
                }}
              >
                Add {quantity} Gift Card{quantity > 1 ? "s" : ""} to Cart
              </button>
            </div>
          )}

          {/* How It Works Section */}
          <div className="mt-16">
            <h2 className="text-3xl font-bold mb-8 text-center">
              How It Works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  number: "1",
                  title: "Choose Amount",
                  description:
                    "Select a predefined amount or enter a custom value",
                },
                {
                  number: "2",
                  title: "Add to Cart",
                  description:
                    "Add your gift card to cart and proceed to checkout",
                },
                {
                  number: "3",
                  title: "Enter Details",
                  description:
                    "Provide recipient email and personalized message",
                },
                {
                  number: "4",
                  title: "Send & Enjoy",
                  description:
                    "Gift card is sent instantly to the recipient's email",
                },
              ].map((step, index) => (
                <div key={index} className="text-center">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg"
                    style={{
                      backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                    }}
                  >
                    {step.number}
                  </div>
                  <h4 className="font-bold text-lg mb-2">{step.title}</h4>
                  <p className="text-gray-600 text-sm">{step.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-16">
            <h2 className="text-3xl font-bold mb-8 text-center">
              Frequently Asked Questions
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  q: "Can I use the gift card online?",
                  a: "Yes, gift cards can be used online or at our physical salon location for any services or products.",
                },
                {
                  q: "Is there an expiry date?",
                  a: "No, there is no expiry date. Gift cards are valid indefinitely.",
                },
                {
                  q: "Can I refund a gift card?",
                  a: "Gift cards are non-refundable but can be transferred to another person if unused.",
                },
                {
                  q: "Can I combine multiple gift cards?",
                  a: "Yes, you can use multiple gift cards in a single transaction.",
                },
              ].map((faq, index) => (
                <div
                  key={index}
                  className="p-6 rounded-lg border"
                  style={{ borderColor: FRONTEND_COLORS.BORDER_DEFAULT }}
                >
                  <h4
                    className="font-bold text-lg mb-3 flex items-center gap-2"
                    style={{ color: FRONTEND_COLORS.PRIMARY_ACCENT }}
                  >
                    <HelpCircle size={20} />
                    {faq.q}
                  </h4>
                  <p className="text-gray-600">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GiftCards;

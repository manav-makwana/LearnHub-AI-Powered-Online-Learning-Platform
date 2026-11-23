import "./Cart.css";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../api/api";
import { loadRazorpay } from "../../utils/loadRazorpay";
import axios from "axios";

export default function Cart() {
  const navigate = useNavigate();
  // Get cart
  const {
    data: cart = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["cart"],

    queryFn: async () => {
      const res = await api.get("/cart");

      if (!res.data.success) {
        throw new Error("Failed to fetch cart");
      }

      return res.data.cart.courses;
    },

    staleTime: 5 * 60 * 1000,
  });

  // Remove course
  const removeMutation = useMutation({
    mutationFn: async (courseId) => {
      const res = await api.delete(`/cart/remove/${courseId}`);

      if (!res.data.success) {
        throw new Error("Failed to remove course");
      }

      return res.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart"],
      });
    },

    onError: (error) => {
      console.log(error.response?.data?.message || error.message);
    },
  });

  const total = cart.reduce(
    (sum, item) => sum + (item.course.Dprice || item.course.Oprice),
    0,
  );

  const discount = cart.reduce(
    (sum, item) => sum + (item.course.Oprice - item.course.Dprice),
    0,
  );

  //  handle buy
  const handlePayment = async (courseIds, purchaseType) => {
    try {
      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error("Razorpay SDK failed to load");
      }

      const { data } = await axios.post(
        "http://localhost:8080/api/payment/create-order",
        {
          courseIds,
          purchaseType,
        },
        { withCredentials: true },
      );

      const order = data.order;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "LearnHub",
        description: "Course Purchase",
        order_id: order.id,

        handler: async (response) => {
          const result = await axios.post(
            "http://localhost:8080/api/payment/verify-payment",
            response,
            { withCredentials: true },
          );

          if (result.data.success) {
            alert(result.data.message);
            navigate(0);
          }
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        alert(response.error.description);
      });

      razorpay.open();
    } catch (error) {
      console.error(error);
      alert("Payment failed");
    }
  };

  if (isLoading) {
    return <h2 className="cart-loading">Loading...</h2>;
  }

  if (isError) {
    return (
      <h2 className="cart-loading">
        {error?.message || "Something went wrong"}
      </h2>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="cart-title">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add courses to start learning.</p>

          <Link to="/">Continue Shopping</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.map((item) => (
              <div className="cart-item" key={item.course._id}>
                <img
                  src={
                    item.course.image
                      ? `https://d135a7isassvsr.cloudfront.net/${item.course.image}`
                      : null
                  }
                  alt={item.course.title}
                />

                <div className="cart-details">
                  <h2>{item.course.title}</h2>

                  <p className="cart-instructor">By {item.course.created_by}</p>

                  <span className="cart-category">{item.course.category}</span>

                  <div className="cart-price">
                    <span className="discount-price">
                      ₹{item.course.Dprice}
                    </span>

                    <span className="original-price">
                      ₹{item.course.Oprice}
                    </span>
                  </div>
                </div>

                <div className="cart-action">
                  <button
                    className="remove-btn"
                    onClick={() => removeMutation.mutate(item.course._id)}
                    disabled={removeMutation.isPending}
                  >
                    {removeMutation.isPending ? "Removing..." : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="summary-card">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Total Courses</span>
              <span>{cart.length}</span>
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>

            <div className="summary-row">
              <span>Discount</span>
              <span>₹{discount}</span>
            </div>

            <hr />

            <div className="summary-total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <hr />

            <div className="security-card">
              <h3>Secure Checkout</h3>

              <p>🔒 Your payment information is encrypted and secure.</p>

              <p>💳 Multiple payment methods supported.</p>

              <p>🛡️ Safe and trusted transactions.</p>
            </div>

            <div className="continue-card">
              <h3>Looking for more courses?</h3>

              <Link to="/explore">Continue Shopping</Link>
            </div>

            <button
              className="checkout-btn"
              onClick={() => {
                const courseIds = cart.map((item) => item.course._id);

                handlePayment(courseIds, "cart");
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

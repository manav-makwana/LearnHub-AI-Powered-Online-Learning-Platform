import "./Cart.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await api.get("/cart");

      if (res.data.success) {
        setCart(res.data.cart.courses);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const removeFromCart = async (courseId) => {
    try {
      const res = await api.delete(`/cart/remove/${courseId}`);

      if (res.data.success) {
        setCart((prev) => prev.filter((item) => item.course._id !== courseId));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const total = cart.reduce(
    (sum, item) => sum + (item.course.Dprice || item.course.Oprice),
    0,
  );

  const proceedTopayment = () => {
    navigate("/cart/purchase");
  };

  if (loading) {
    return <h2 className="cart-loading">Loading...</h2>;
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
                    onClick={() => removeFromCart(item.course._id)}
                  >
                    Remove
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
              <span>
                ₹
                {cart.reduce(
                  (sum, item) =>
                    sum + (item.course.Oprice - item.course.Dprice),
                  0,
                )}
              </span>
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

            <button className="checkout-btn" onClick={proceedTopayment}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

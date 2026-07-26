import "./Footer.css";
import { Link } from "react-router-dom";
import { data } from "../../../public/data"; 

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* About */}
        <div className="footer-section">
          <h3>LearnHub</h3>
          <p>
            Empowering learners with quality courses from industry experts.
          </p>
        </div>

        {/* Explore */}
        <div className="footer-section">
          <h4>Explore</h4>

          <Link to="/">Home</Link>
          <Link to="/explore">Courses</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        {/* Dynamic Categories */}
        <div className="footer-section footer-category">
          <h4>Categories</h4>

          <div className="category-grid">
            {data.map((category) => (
              <Link
                key={category.name}
                to={`/explore?category=${category.name}`}
              >
                {category.name.replaceAll("-", " ")}
              </Link>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="footer-section">
          <h4>Support</h4>

          <Link to="/help">Help Center</Link>
          <Link to="/terms">Terms & Conditions</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/faq">FAQ</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 LearnHub. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
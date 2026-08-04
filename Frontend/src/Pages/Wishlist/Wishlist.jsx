import "./Wishlist.css";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../../api/api";
import { calculaterating } from "../../../public/function";
import { useNavigate } from "react-router-dom";

export default function Wishlist() {
  const userData = useSelector((state) => state.auth.userData);

  const [wishlist, setWishlist] = useState([]);

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchWishlist = async () => {
    try {
      const res = await api.get("/wishlist");
        
      
      if (res.data.success) {
        setWishlist(res.data.wishlist.courses);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  if (loading) {
    return <h2>Loading...</h2>;
  }

  const ShowCourse = (id) => {
    navigate(`/showpage/${id}`);
  };

  return (
    <div className="wishlist-page">
      <div className="wishlist-pageheader">
        <h1>My Wishlist</h1>
        <button
          className="wishlistback-btn"
          onClick={() => navigate("/explore")}
        >
          ← Back
        </button>
      </div>

      {!wishlist?.length ? (
        <h3>No courses in wishlist</h3>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((course, index) => {
            const { avgrating, raters } = calculaterating(
              course?.reviews || [],
            );

            const totalSections = course?.courseVideos?.length || 0;

            const totalLectures =
              course?.courseVideos?.reduce(
                (acc, section) => acc + (section?.videos?.length || 0),
                0,
              ) || 0;

            const discount = course?.Oprice
              ? Math.round(
                  ((course.Oprice - course.Dprice) / course.Oprice) * 100,
                )
              : 0;

            return (
              <div
                className="wishlist-card"
                key={index}
                onClick={() => ShowCourse(course._id)}
              >
                <div className="wishlist-img-box">
                  <img
                    src={
                      course?.image
                        ? `https://d135a7isassvsr.cloudfront.net/${course.image}`
                        : null
                    }
                    alt={course?.title}
                    className="wishlist-img"
                  />

                  <span className="discount-badge">{discount}% OFF</span>
                </div>

                <div className="wishlist-content">
                  <h2>{course?.title}</h2>

                  <p className="course-desc">
                    {course?.description?.slice(0, 120)}...
                  </p>

                  <p className="creator">By {course?.created_by}</p>

                  <div className="rating-row">
                    <span>⭐ {avgrating || 0}</span>
                    <span>({raters} raters)</span>
                  </div>

                  <div className="meta-row">
                    <span>{totalSections} Sections</span>
                    <span>{totalLectures} Lectures</span>
                    <span>{course?.language}</span>
                  </div>

                  <div className="category-tags">
                    <span>{course?.category}</span>
                    <span>{course?.subCategory}</span>
                  </div>

                  <div className="price-row">
                    <span className="discount">₹{course?.Dprice}</span>

                    <span className="original">₹{course?.Oprice}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

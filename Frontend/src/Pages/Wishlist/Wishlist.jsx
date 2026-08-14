import "./Wishlist.css";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/api";
import { calculaterating } from "../../../public/function";
import { useNavigate } from "react-router-dom";

export default function Wishlist() {
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/wishlist");

      if (!res.data.success) {
        throw new Error("Failed to fetch wishlist");
      }

      return res.data.wishlist.courses;
    },
    staleTime: 1 * 60 * 1000
  });

  const wishlist = data || [];

  const ShowCourse = (id) => {
    navigate(`/showpage/${id}`);
  };

  if (isLoading) {
    return (
      <div className="wishlist-loading">
        <h2>Loading wishlist...</h2>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="wishlist-error">
        <h2>Failed to load wishlist</h2>
        <p>{error?.message}</p>
      </div>
    );
  }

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

      {!wishlist.length ? (
        <div className="wishlist-empty">
          <h3>No courses in wishlist</h3>

          <button
            onClick={() => navigate("/explore")}
            className="wishlist-explore-btn"
          >
            Explore Courses
          </button>
        </div>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((course) => {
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
                key={course._id}
                onClick={() => ShowCourse(course._id)}
              >
                <div className="wishlist-img-box">
                  <img
                    src={
                      course?.image
                        ? `https://d135a7isassvsr.cloudfront.net/${course.image}`
                        : null
                    }
                    alt={course?.title || "Course"}
                    className="wishlist-img"
                  />

                  {discount > 0 && (
                    <span className="discount-badge">{discount}% OFF</span>
                  )}
                </div>

                <div className="wishlist-content">
                  <h2>{course?.title}</h2>

                  <p className="course-desc">
                    {course?.description
                      ? `${course.description.slice(0, 120)}...`
                      : "No description available"}
                  </p>

                  <p className="creator">By {course?.created_by}</p>

                  <div className="rating-row">
                    <span>⭐ {avgrating || 0}</span>
                    <span>({raters || 0} raters)</span>
                  </div>

                  <div className="meta-row">
                    <span>{totalSections} Sections</span>
                    <span>{totalLectures} Lectures</span>
                    <span>{course?.language}</span>
                  </div>

                  <div className="category-tags">
                    {course?.category && <span>{course.category}</span>}

                    {course?.subCategory && <span>{course.subCategory}</span>}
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

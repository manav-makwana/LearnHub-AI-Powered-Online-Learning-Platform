import  { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "./RecommendedCourses.css";

const RecommendedCourses = ({ courseId }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!courseId) return;

    const fetchRecommendedCourses = async () => {
      setLoading(true);

      try {
        const res = await api.get(`/course/${courseId}/recommendations`);

        setCourses(res.data || []);
      } catch (error) {
        console.error("Error fetching recommended courses:", error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendedCourses();
  }, [courseId]);

  const openCourse = (id) => {
    navigate(`/course/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <section className="recommended-section">
        <h2>Recommended Courses</h2>
        <p className="recommended-message">Loading recommended courses...</p>
      </section>
    );
  }

  if (courses.length === 0) {
    return null;
  }

  return (
    <section className="recommended-section">
      <div className="recommended-header">
        <div>
          <h2>Recommended Courses</h2>
          <p>Continue learning with courses related to this topic.</p>
        </div>
      </div>

      <div className="recommended-grid">
        {courses.map((item) => (
          <article className="recommended-card" key={item._id}>
            <img
              className="recommended-image"
              src={
                item.image
                  ? `https://d135a7isassvsr.cloudfront.net/${item.image}`
                  : "/default-course.png"
              }
              alt={item.title}
              onError={(e) => {
                e.currentTarget.src = "/default-course.png";
              }}
            />

            <div className="recommended-content">
              <span className="recommended-category">{item.category}</span>

              <h3>{item.title}</h3>

              <p className="recommended-description">{item.description}</p>

              <div className="recommended-details">
                <span>{item.subCategory}</span>
                <span>{item.language}</span>
              </div>

              <div className="recommended-footer">
                <strong>₹{item.Dprice ?? item.Oprice ?? 0}</strong>

                <button
                  onClick={() => openCourse(item._id)}
                  className="recommended-btn"
                >
                  View Course
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default RecommendedCourses;

import "./EaringDashboard.css";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../../api/api";

export default function EaringDashboard() {
  const userData = useSelector((state) => state.auth.userData);

  const [loading, setLoading] = useState(false);
  const [coursesInfo, setCourseInfo] = useState([]);

  const courseList = userData?.courses || [];

  const fetchcourseinfo = async () => {
    if (!courseList.length) return;

    setLoading(true);

    try {
      const res = await api.post("/instructor/courseinfo", courseList);

      if (res.data.success) {
        setCourseInfo(res.data.data);
      }
    } catch (error) {
      console.log(
        "FRONTEND ERROR:",
        error.response?.data?.message || error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchcourseinfo();
  }, [courseList]);

  const totalbuyer = (coursesInfo) => {
    let total = 0;

    coursesInfo.forEach((course) => {
      total += course?.users_id?.length || 0;
    });

    return total;
  };

  const totalprofit = (coursesInfo) => {
    let total = 0;

    coursesInfo.forEach((course) => {
      total +=
        (course?.users_id?.length || 0) * (course?.course_id?.Dprice || 0);
    });

    return total;
  };

  return (
    <div className="earningdash-container">
      <h1 className="earningdash-title">Earning Dashboard</h1>

      <div className="earningdash-summary-box">
        <div className="earningdash-summary-card">
          <h2>Total Buyers : </h2>
          <h1>{totalbuyer(coursesInfo)}</h1>
        </div>

        <div className="earningdash-summary-card">
          <h2>Total Profit : </h2>
          <h1>₹ {totalprofit(coursesInfo)}</h1>
        </div>

        <div className="earningdash-summary-card">
          <h2>Course Created : </h2>
          <h1>{userData?.courses?.length || 0}</h1>
        </div>
      </div>

      {loading ? (
        <div className="earningdash-loading">Loading...</div>
      ) : (
        <div className="earningdash-course-grid">
          {coursesInfo?.map((course, index) => (
            <div className="earningdash-course-card" key={index}>
              <img
                className="earningdash-course-image"
                src={
                  course?.course_id?.image
                    ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${course?.course_id?.image}`
                    : null
                }
                alt={course?.course_id?.title}
              />

              <div className="earningdash-course-content">
                <h3 className="earningdash-course-title">
                  {course?.course_id?.title}
                </h3>

                <div className="earningdash-course-info">
                  <div className="earningdash-course-info-box">
                    <p className="earningdash-info-label">Original Price</p>
                    <p className="earningdash-info-value">
                      ₹{course?.course_id?.Oprice}
                    </p>
                  </div>

                  <div className="earningdash-course-info-box">
                    <p className="earningdash-info-label">Discount Price</p>
                    <p className="earningdash-info-value">
                      ₹{course?.course_id?.Dprice}
                    </p>
                  </div>

                  <div className="earningdash-course-info-box">
                    <p className="earningdash-info-label">Reviews</p>
                    <p className="earningdash-info-value">
                      {course?.course_id?.reviews?.length || 0}
                    </p>
                  </div>

                  <div className="earningdash-course-info-box">
                    <p className="earningdash-info-label">Category</p>
                    <p className="earningdash-info-value">
                      {course?.course_id?.category}
                    </p>
                  </div>
                </div>
              </div>

              <div className="earningdash-profit-box">
                <h3>Net Profit :</h3>
                <p>
                  ₹
                  {(course?.users_id?.length || 0) *
                    (course?.course_id?.Dprice || 0)}
                </p>

                <div className="earningdash-buyers">
                  Buyers: {course?.users_id?.length || 0}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

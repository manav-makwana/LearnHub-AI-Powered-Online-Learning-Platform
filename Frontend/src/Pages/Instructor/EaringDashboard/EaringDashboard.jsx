import "./EaringDashboard.css";
import { useSelector } from "react-redux";
import api from "../../../api/api";
import { useQuery } from "@tanstack/react-query";

export default function EaringDashboard() {
  const userData = useSelector((state) => state.auth.userData);

  const courseList = userData?.courses || [];

  const {
    data: coursesInfo = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["courseInfo", userData?._id],

    queryFn: async () => {
      const res = await api.post("/instructor/courseinfo", courseList);

      if (!res.data.success) {
        throw new Error("Failed to fetch course information");
      }

      return res.data.data;
    },

    enabled: courseList.length > 0,

    staleTime: 5 * 60 * 1000,
  });

  const totalbuyer = () => {
    return coursesInfo.reduce(
      (total, course) => total + (course?.users_id?.length || 0),
      0,
    );
  };

  const totalprofit = () => {
    return coursesInfo.reduce(
      (total, course) =>
        total +
        (course?.users_id?.length || 0) * (course?.course_id?.Dprice || 0),
      0,
    );
  };

  if (isLoading) {
    return <div className="earningdash-loading">Loading...</div>;
  }

  if (isError) {
    return (
      <div className="earningdash-loading">
        {error?.message || "Something went wrong"}
      </div>
    );
  }

  return (
    <div className="earningdash-container">
      <h1 className="earningdash-title">Earning Dashboard</h1>

      <div className="earningdash-summary-box">
        <div className="earningdash-summary-card">
          <h2>Total Buyers :</h2>
          <h1>{totalbuyer()}</h1>
        </div>

        <div className="earningdash-summary-card">
          <h2>Total Profit :</h2>
          <h1>₹ {totalprofit()}</h1>
        </div>

        <div className="earningdash-summary-card">
          <h2>Course Created :</h2>
          <h1>{courseList.length}</h1>
        </div>
      </div>

      <div className="earningdash-course-grid">
        {coursesInfo.map((course) => (
          <div className="earningdash-course-card" key={course.course_id?._id}>
            <img
              className="earningdash-course-image"
              src={
                course?.course_id?.image
                  ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${course.course_id.image}`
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
    </div>
  );
}

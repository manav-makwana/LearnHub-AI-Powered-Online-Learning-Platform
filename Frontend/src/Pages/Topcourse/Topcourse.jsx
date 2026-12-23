import api from "../../api/api";
import { useEffect, useState } from "react";
import { CourseCard } from "../../components/index";
import { useNavigate } from "react-router-dom";
import "./Topcourse.css";

export default function Topcourse() {
  const [courses, setCourse] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    try {
      const res = await api.get("/course/popularcourses");
      let courseData = res.data;
      let newCourseData = courseData.map((course_data) => course_data.course);
      setCourse(newCourseData);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // search/category change
  useEffect(() => {
    fetchCourses();
  }, []);

  const handleshowpage = (id) => {
    navigate(`/showpage/${id}`);
  };

  return (
    <div className="explore-container">
      <div className="top-bar">
        <h1 className="exploreH">All Courses</h1>
      </div>
      <div className="courses-grid">
        {loading ? (
          <div className="loading-container">
            <h1>Loading...</h1>
          </div>
        ) : courses.length === 0 ? (
          <div className="no-courses">
            <h1>No Courses available</h1>
          </div>
        ) : (
          courses.map((course) => (
            <div
              key={course._id}
              className="course-wrapper"
              onClick={() => handleshowpage(course._id)}
            >
              <CourseCard course={course} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

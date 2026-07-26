import { useEffect, useState } from "react";
import api from "../../api/api";
import { HomeCourseCard } from "../../components";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const [data, setdata] = useState([]);
  const [pagenumber, setPagenumber] = useState(1);
  const [totalPages, setTotalpages] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // fetch all courses
  const fetchcourses = async () => {
    try {
      setLoading(true);

      const res = await api.get(`/course/getpages?page=${pagenumber}&limit=12`);

      setdata(res.data.fetchdata);   
      setTotalpages(Math.ceil(res.data.total / 12));
    } finally {
      setLoading(false);
    }
  };

  // useEffect for next page course fetch
  useEffect(() => {
    fetchcourses();
  }, [pagenumber]);

  // show course page
  const ShowCourse = (id) => {
    navigate(`/showpage/${id}`);
  };

  return (
    <div className="home-container">
      <h1 className="home-title">Home page</h1>

      <div className="course-grid">
        {data.map((course) => (
          <div
            key={course._id}
            className="course-wrapper"
            onClick={() => ShowCourse(course._id)}
          >
            <HomeCourseCard course={course} />
          </div>
        ))}
      </div>

      <div className="pagination">
        <button
          className="page-btn"
          onClick={() => setPagenumber((prev) => prev - 1)}
          disabled={loading || pagenumber === 1}
        >
          Prev
        </button>

        <span className="page-number">
          {pagenumber} of {totalPages}
        </span>

        <button
          className="page-btn"
          onClick={() => setPagenumber((prev) => prev + 1)}
          disabled={loading || pagenumber === totalPages}
        >
          Next
        </button>
      </div>
      {loading && <p>Loading...</p>}
    </div>
  );
}

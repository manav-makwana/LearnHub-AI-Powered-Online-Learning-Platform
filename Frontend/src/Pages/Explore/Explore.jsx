import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { CourseCard } from "../../components/index";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Explore.css";

export default function Explore() {
  const [courses, setCourse] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigate = useNavigate();
  const [searchparams, setSearchParams] = useSearchParams();
  const search = searchparams.get("search");
  const category = searchparams.get("category");
  const subcategory = searchparams.get("subcategory");
  const sort = searchparams.get("sort");

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchCourses = async (pageNumber = 1) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const res = await axios.get("http://localhost:8080/api/course", {
        params: {
          search: search || undefined,
          category: category || undefined,
          subcategory: subcategory || undefined,
          sort: sort || undefined,
          page: pageNumber,
          limit: 15,
        },
      });

      const newCourses = res.data.courses;

      setCourse((prev) => {
        const updatedCourses =
          pageNumber === 1 ? newCourses : [...prev, ...newCourses];

        setHasMore(updatedCourses.length < res.data.total);
        return updatedCourses;
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // search/category change
  useEffect(() => {
    setCourse([]);
    setPage(1);
    setHasMore(true);
    setLoading(true);

    const delay = setTimeout(() => {
      fetchCourses(1);
    }, 500);

    return () => clearTimeout(delay);
  }, [search, category, subcategory, sort]);

  // pagination
  useEffect(() => {
    if (page === 1) return;
    fetchCourses(page);
  }, [page]);

  // infinite scroll

  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  useEffect(() => {
    loadingRef.current = loading;
    hasMoreRef.current = hasMore;
  }, [loading, hasMore]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight / 2 &&
        !loadingRef.current &&
        hasMoreRef.current
      ) {
        setPage((prev) => prev + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleshowpage = (id) => {
    navigate(`/showpage/${id}`);
  };

  return (
    <div className="explore-container">
      <div className="top-bar">
        <h1 className="exploreH">All Courses</h1>
        <select
          className="sort-select"
          value={sort || ""}
          onChange={(e) =>
            setSearchParams({
              search: search || "",
              category: category || "",
              subcategory: subcategory || "",
              sort: e.target.value,
            })
          }
        >
          <option value="">Sort By</option>
          <option value="price_asc">Price ↑</option>
          <option value="price_desc">Price ↓</option>
        </select>
      </div>
      <div className="courses-grid">
        {loading ? (
          <div className="loading-container">
            <h1>Loading...</h1>
          </div>
        ) : courses.length === 0 ? (
          <div className="no-courses">
            <h1>No Courses Found</h1>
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

      {loadingMore && <h2 className="loadingmore">Loading more...</h2>}
    </div>
  );
}

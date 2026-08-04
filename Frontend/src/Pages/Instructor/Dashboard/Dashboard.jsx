import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import api from "../../../api/api";
import { useEffect, useState } from "react";
import { CourseCard } from "../../../components/index";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { setUserData } from "../../../context/authSlice";

export default function Home() {
  const userData = useSelector((state) => state.auth.userData);
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // handle add course form to render
  const handleaddform = () => {
    navigate("/instructor/addcourse");
  };

  // fetch user details
  const fetchuser = async () => {
    try {
      const res = await api.get(`/instructor/user/${userData._id}`);
      console.log(res.data);
      
      setUser(res.data);
      dispatch(setUserData(res.data));
    } catch (error) {
      console.log(error);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchuser();
  }, []);

  if (loading) {
    return <h1>Loading.....</h1>;
  }

  // handle show page to click
  const handleshow = (id) => {
    navigate(`/showpage/${id}`);
  };

  return (
    <>
      <div className="main">
        <div className="main-header">
          <h1>DashBoard</h1>
        </div>
        <div className="course">
          <h3>craete a new course</h3>
          <button onClick={handleaddform}>+ Add</button>
        </div>

        <hr />
        <h2 className="title">Courses created by you</h2>

        {/* show all courses created by you */}
        <div className="show-course">
          {user.courses.map((course) => (
            <div key={course._id} onClick={() => handleshow(course._id)}>
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

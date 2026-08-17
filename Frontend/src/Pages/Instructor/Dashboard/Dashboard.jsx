import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import api from "../../../api/api";
import { CourseCard } from "../../../components/index";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const userData = useSelector((state) => state.auth.userData);
  const navigate = useNavigate();

  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["dashboard", userData?._id],

    queryFn: async () => {
      const res = await api.get(`/instructor/user/${userData?._id}`);

      return res.data;
    },

    enabled: !!userData?._id,

    staleTime: 5 * 60 * 1000,
  });

  const handleaddform = () => {
    navigate("/instructor/addcourse");
  };

  const handleshow = (id) => {
    navigate(`/showpage/${id}`);
  };

  if (isLoading) {
    return <h1>Loading.....</h1>;
  }

  if (isError) {
    return <h1>{error?.message || "Something went wrong"}</h1>;
  }

  return (
    <div className="main">
      <div className="main-header">
        <h1>Dashboard</h1>
      </div>

      <div className="course">
        <h3>Create a new course</h3>
        <button onClick={handleaddform}>+ Add</button>
      </div>

      <hr />

      <h2 className="title">Courses created by you</h2>

      <div className="show-course">
        {user?.courses?.map((course) => (
          <div key={course._id} onClick={() => handleshow(course._id)}>
            <CourseCard course={course} />
          </div>
        ))}
      </div>
    </div>
  );
}

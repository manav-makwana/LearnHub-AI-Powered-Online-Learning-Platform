import {
  AllCommentBox,
  ShowCourse,
  CommentBox,
  CourseContent,
} from "../../components/index";
import axios from "axios";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./CoursePage.css";
import { useSelector } from "react-redux";
import api from "../../api/api";

export default function CoursePage() {
  const auth = useSelector((state) => state.auth.status);
  const { id: course_id } = useParams();
  const [course, setCourse] = useState({});
  const [loading, setLoading] = useState(true);

  // fetch course
  const fetchCourse = async () => {
    try {
      const res = await api.get(`/course/show/${course_id}`);
      setCourse(res.data);
    } catch (error) {
      setLoading(false);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [course_id]);

  if (loading) {
    return <h1 className="loading-text">Loading.....</h1>;
  }

  const oncomplete = async () => {
    await fetchCourse();
  };

  // called showCourse component
  return (
    <div>
      {/* showcourse details component */}
      <ShowCourse course={course} />

      <CourseContent sections={course.courseVideos} />
      <hr />

      {/* comment box component */}
      {auth && <CommentBox course_id={course_id} oncomplete={oncomplete} />}
      <hr />

      {/* all comment component */}
      <AllCommentBox
        course_id={course_id}
        coursereviews={course.reviews || []}
        oncomplete={oncomplete}
      />
    </div>
  );
}

import {
  AllCommentBox,
  ShowCourse,
  CommentBox,
  CourseContent,
  RecommendedCourses,
} from "../../components/index";

import { useParams } from "react-router-dom";
import "./CoursePage.css";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/api";

export default function CoursePage() {
  const auth = useSelector((state) => state.auth.status);
  const { id: course_id } = useParams();

  const {
    data: course,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["course", course_id],

    queryFn: async () => {
      const res = await api.get(`/course/show/${course_id}`);

      return res.data;
    },

    enabled: !!course_id,

    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return <h1 className="loading-text">Loading.....</h1>;
  }

  if (isError) {
    return (
      <h1 className="loading-text">
        {error?.message || "Something went wrong"}
      </h1>
    );
  }

  const oncomplete = async () => {
    await refetch();
  };

  return (
    <div>
      <ShowCourse course={course} />

      <CourseContent sections={course?.courseVideos || []} />

      <RecommendedCourses courseId={course?._id} />

      <hr />

      {auth && <CommentBox course_id={course_id} oncomplete={oncomplete} />}

      <hr />

      <AllCommentBox
        course_id={course_id}
        coursereviews={course?.reviews || []}
        oncomplete={oncomplete}
      />
    </div>
  );
}

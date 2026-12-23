import { useState, useEffect } from "react";
import "./AllCommentBox.css";
import api from "../../api/api";
import { useSelector } from "react-redux";
import { BiLike } from "react-icons/bi";
import { BiSolidLike } from "react-icons/bi";
import { BiDislike } from "react-icons/bi";
import { BiSolidDislike } from "react-icons/bi";
import { useRef } from "react";

export default function AllCommentBox({
  course_id,
  coursereviews,
  oncomplete,
}) {
  const userData = useSelector((state) => state.auth.userData);
  const [fillter, setFillter] = useState("0");
  const [likedReviews, setLikedReviews] = useState({});
  const [dislikedReviews, setDislikedReviews] = useState({});
  const comment = useRef(null);

  // handle review delete
  const handlereviewdelete = async (course_id, reviewid) => {
    try {
      const res = await api.delete(
        `/review/deletereview/${reviewid}/${course_id}`,
      );
      oncomplete();
    } catch (error) {
      console.log(error);
    }
  };

  // review fillter by stars
  const fillterReview =
    fillter === "0"
      ? coursereviews
      : coursereviews.filter((review) => review.rating === Number(fillter));

  useEffect(() => {
    if (!coursereviews || !userData?._id) return;

    const liked = {};
    const disliked = {};

    coursereviews.forEach((review) => {
      liked[review._id] = review.likes?.includes(userData._id);
      disliked[review._id] = review.dislikes?.includes(userData._id);
    });

    setLikedReviews(liked);
    setDislikedReviews(disliked);
  }, [coursereviews, userData]);

  // Like
  const handleLike = async (id) => {
    try {
      // frontend toggle
      setLikedReviews((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));

      setDislikedReviews((prev) => ({
        ...prev,
        [id]: false,
      }));

      // backend call

      const res = await api.post(`/review/toggle-like/${id}`);

      oncomplete(); // refresh comments/likes count
    } catch (error) {
      console.log(error);
    }
  };

  const handleDislike = async (id) => {
    try {
      setDislikedReviews((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));

      setLikedReviews((prev) => ({
        ...prev,
        [id]: false,
      }));

      const res = await api.post(`/review/toggle-dislike/${id}`);

      oncomplete();
    } catch (error) {
      console.log(error);
    }
  };
  1;

  return (
    <div className="commentshow-contaniter">
      <div className="commentshow-header">
        <h3>All Comments</h3>
        <select onChange={(e) => setFillter(e.target.value)}>
          <option value="0">Filter by rating</option>
          <option value="5">5</option>
          <option value="4">4</option>
          <option value="3">3</option>
          <option value="2">2</option>
          <option value="1">1</option>
        </select>
      </div>
      <div className="commentshow-section">
        {fillterReview && fillterReview.length > 0 ? (
          fillterReview.map((review) => (
            <div className="commentshow-body" key={review._id}>
              <div className="review-user">
                <img
                  className="review-profile-img"
                  src={
                    review.author?.profileImage
                      ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${review.author.profileImage}`
                      : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyKpQUy8JP90MAZxFjU0P9bPqkUWL35fd8Ag&s"
                  }
                  alt={review.author?.username || "User"}
                />

                <div>
                  <p className="review-author">
                    By: @{review.author?.username}
                  </p>
                </div>
              </div>
              <h4>{review.review}</h4>
              <p>Rating: {review.rating} ⭐</p>

              <div className="forlike">
                <div>
                  {likedReviews[review._id] ? (
                    <BiSolidLike
                      className="liked"
                      onClick={() => handleLike(review._id)}
                    />
                  ) : (
                    <BiLike onClick={() => handleLike(review._id)} />
                  )}
                  <span>{review?.likes?.length || 0}</span>
                </div>

                <div className="fordislike">
                  {dislikedReviews[review._id] ? (
                    <BiSolidDislike
                      className="disliked"
                      onClick={() => handleDislike(review._id)}
                    />
                  ) : (
                    <BiDislike onClick={() => handleDislike(review._id)} />
                  )}
                  <span>{review?.dislikes?.length || 0}</span>
                </div>
              </div>

              {review?.author?._id?.toString() === userData?._id?.toString() && (
                <>
                  <button
                    className="delete-btn2"
                    onClick={() => handlereviewdelete(course_id, review._id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))
        ) : (
          <p>No reviews found</p>
        )}
      </div>
    </div>
  );
}

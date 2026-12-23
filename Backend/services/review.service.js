import Review from "../Models/review.js";
import Course from "../Models/course.js";

// ADD REVIEW
export const addReview = async (courseId, userId, data) => {
  const course = await Course.findById(courseId);

  if (!course) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found.",
    };
  }

  const newReview = await Review.create({
    rating: data.rating,
    review: data.review.trim(),
    author: userId,
    course_id: courseId,
  });

  course.reviews.push(newReview._id);
  await course.save();

  return {
    success: true,
    statusCode: 201,
    message: "Review created successfully.",
    review: newReview,
  };
};

// DELETE REVIEW
export const deleteReview = async (reviewId, courseId, userId) => {
  const course = await Course.findById(courseId);

  if (!course) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found.",
    };
  }

  const review = await Review.findById(reviewId);

  if (!review) {
    return {
      success: false,
      statusCode: 404,
      message: "Review not found.",
    };
  }

  if (String(review.author) !== String(userId)) {
    return {
      success: false,
      statusCode: 403,
      message: "You are not authorized to delete this review.",
    };
  }

  course.reviews.pull(reviewId);

  await course.save();
  await Review.findByIdAndDelete(reviewId);

  return {
    success: true,
    statusCode: 200,
    message: "Review deleted successfully.",
  };
};

// TOGGLE LIKE
export const toggleLikeService = async (reviewId, userId) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    return {
      success: false,
      statusCode: 404,
      message: "Review not found.",
    };
  }

  const alreadyLiked = review.likes.some(
    (id) => id.toString() === userId.toString(),
  );

  if (alreadyLiked) {
    review.likes.pull(userId);
  } else {
    review.likes.addToSet(userId);
    review.dislikes.pull(userId);
  }

  await review.save();

  return {
    success: true,
    statusCode: 200,
    message: "Like updated successfully.",
    likesCount: review.likes.length,
    dislikesCount: review.dislikes.length,
  };
};

// TOGGLE DISLIKE
export const toggleDislikeService = async (reviewId, userId) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    return {
      success: false,
      statusCode: 404,
      message: "Review not found.",
    };
  }

  const alreadyDisliked = review.dislikes.some(
    (id) => id.toString() === userId.toString(),
  );

  if (alreadyDisliked) {
    review.dislikes.pull(userId);
  } else {
    review.dislikes.addToSet(userId);
    review.likes.pull(userId);
  }

  await review.save();

  return {
    success: true,
    statusCode: 200,
    message: "Dislike updated successfully.",
    likesCount: review.likes.length,
    dislikesCount: review.dislikes.length,
  };
};

import {
  addReview,
  deleteReview,
  toggleLikeService,
  toggleDislikeService,
} from "../services/review.service.js";

// ADD REVIEW
export const addreview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;
    const userId = req.user.id;

    const result = await addReview(id, userId, {
      rating,
      review,
    });

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
      review: result.review,
    });
  } catch (error) {
    console.error("Add Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// DELETE REVIEW
export const deletereview = async (req, res) => {
  try {
    const { reviewid, id } = req.params;
    const userId = req.user._id;

    const result = await deleteReview(reviewid, id, userId);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// TOGGLE LIKE
export const toggleLike = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;

    const result = await toggleLikeService(reviewId, userId);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
      likesCount: result.likesCount,
      dislikesCount: result.dislikesCount,
    });
  } catch (error) {
    console.error("Toggle Like Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// TOGGLE DISLIKE
export const toggleDislike = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;

    const result = await toggleDislikeService(reviewId, userId);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
      likesCount: result.likesCount,
      dislikesCount: result.dislikesCount,
    });
  } catch (error) {
    console.error("Toggle Dislike Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

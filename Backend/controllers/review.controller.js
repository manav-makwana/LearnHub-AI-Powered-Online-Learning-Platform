import Review from "../Models/review.js";
import Course from "../Models/course.js";

export const addreview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;
    let newreview = new Review({
      rating,
      review,
      author: req.user.id,
    });
    await newreview.save();

    const course = await Course.findById(id);
    course.reviews.push(newreview._id);
    await course.save();

    res.status(201).json({
      message: "review created successfully",
      review: newreview,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const deletereview = async (req, res) => {
  try {
    const { reviewid, id } = req.params;
    await Course.findByIdAndUpdate(id, { $pull: { reviews: reviewid } });
    await Review.findByIdAndDelete(reviewid);
    res.status(200).json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const toggleLike = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id; // from auth middleware

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    // already liked -> remove like (unlike)
    if (review.likes.includes(userId)) {
      review.likes.pull(userId);
    } else {
      // add like
      review.likes.push(userId);

      // remove dislike if present
      review.dislikes.pull(userId);
    }

    await review.save();

    res.status(200).json({
      message: "Like updated",
      likesCount: review.likes.length,
      dislikesCount: review.dislikes.length,
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

export const toggleDislike = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    // if already disliked -> remove dislike
    if (review.dislikes.includes(userId)) {
      review.dislikes.pull(userId);
    } else {
      review.dislikes.push(userId);

      // remove like if exists
      review.likes.pull(userId);
    }

    await review.save();

    res.status(200).json({
      message: "Dislike updated",
      likesCount: review.likes.length,
      dislikesCount: review.dislikes.length,
    });
  } catch (error) {
    res.status(500).json(error);
  }
};



import {
  addToWishlist,
  removeFromWishlist,
  getWishlistStatus as getWishlistStatusService,
  getWishlist as getWishlistService,
} from "../services/wishlist.service.js";

export const addtowishlist = async (req, res) => {
  try {
    const { id: courseId, userId } = req.params;

    const result = await addToWishlist(courseId, userId);

    return res.status(result.statusCode).json(result);
  } catch (error) {
    console.error("Add wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const removefromwishlist = async (req, res) => {
  try {
    const { id: courseId, userId } = req.params;

    const result = await removeFromWishlist(courseId, userId);

    return res.status(result.statusCode).json(result);
  } catch (error) {
    console.error("Remove wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getWishlistStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const result = await getWishlistStatusService(courseId, userId);

    return res.status(result.statusCode).json(result);
  } catch (error) {
    console.error("Wishlist status error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await getWishlistService(userId);

    return res.status(result.statusCode).json(result);
  } catch (error) {
    console.error("Get wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

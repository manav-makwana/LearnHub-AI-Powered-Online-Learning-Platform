import {
  userProfile,
  profileUpdate,
  removeUserImage,
} from "../services/profile.service.js";

export const getprofile = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userProfile(id);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }
    return res.status(result.statusCode).json(result.fetchprofile);
  } catch (error) {
    console.error("server side fetch profile failed", error);

    res.status(500).json({ message: error.message });
  }
};

export const updateprofile = async (req, res) => {
  try {
    const { id } = req.params;
    const userData = req.body;

    const result = await profileUpdate(userData, id);

    if (!result.success) {
      return res.status(result.status).json({
        success: result.success,
        message: result.message,
      });
    }
    return res.status(result.status).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("server side update profile failed", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const removeimage = async (req, res) => {
  try {
    const { userid, imageUrl } = req.query;

    const result = await removeUserImage(userid, imageUrl);

    if (result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    } else {
      res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }
  } catch (error) {
    console.error("server side remove profile iMage failed", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

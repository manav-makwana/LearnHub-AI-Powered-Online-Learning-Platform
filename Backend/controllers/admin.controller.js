import {
  fetchAllUser,
  deleteUser,
  editUser,
} from "../services/admin.service.js";

export const alluser = async (req, res) => {
  try {
    const { search, page = 1, limit = 15 } = req.query;

    const result = await fetchAllUser({ search, page, limit });

    if (!result.success) {
      return res.status(500).json({ message: "failed to fetch all users" });
    }

    return res
      .status(result.statusCode)
      .json({ alluser: result.alluser, total: result.total });
  } catch (error) {
    console.error("server side admin fetch all users fails", error);
    return res.status(500).json({ message: "failed to fetch all users" });
  }
};

export const deleteuser = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await deleteUser({ id });
    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
      });
    }
    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("server side admin delete users fails", error);
    return res.status(500).json({ message: "failed to delete users" });
  }
};

export const edituser = async (req, res) => {
  try {
    const { id } = req.params;

    const userDetail = req.body;

    const { success, message, statusCode } = await editUser(userDetail, id);

    return res.status(statusCode).json({
      success: success,
      message: message,
    });
  } catch (error) {
    console.error("server side admin edit users fails", error);
    return res.status(500).json({ message: "failed to edit users" });
  }
};

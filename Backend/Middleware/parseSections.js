export const parseSections = (req, res, next) => {
  try {
    if (req.body.sections) {
      req.body.sections = JSON.parse(req.body.sections);
    }

    next();
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "Invalid sections format",
    });
  }
};

export default parseSections;
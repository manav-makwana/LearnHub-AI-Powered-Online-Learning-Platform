import Course from "../Models/course.js";

export const allcourse = async (req, res) => {
  try {
    const {
      search,
      category,
      subcategory,
      sort,
      page = 1,
      limit = 15,
    } = req.query;

    let filter = {};

    if (category) filter.category = { $regex: category, $options: "i" };
    if (subcategory)
      filter.subCategory = { $regex: subcategory, $options: "i" };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { created_by: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { subCategory: { $regex: search, $options: "i" } },
        { mainContent: { $regex: search, $options: "i" } },
        { language: { $regex: search, $options: "i" } },
      ];
    }

    let sortOption = {};

    if (req.query.sort === "price_asc") {
      sortOption.Dprice = 1;
    } else if (req.query.sort === "price_desc") {
      sortOption.Dprice = -1;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const courses = await Course.find(filter)
      .select("title image description Oprice Dprice created_by mainContent")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    const total = await Course.countDocuments(filter);

    res.status(200).json({ courses, total });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const showcourse = async (req, res) => {
  try {
    const { id } = req.params;
    const fetchcourse = await Course.findById(id).populate({
      path: "reviews",
      populate: { path: "author" },
    });
    res.send(fetchcourse);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const getpages = async (req, res) => {
  try {
    const { limit = 12, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const fetchdata = await Course.find({})
      .select("title image description Oprice Dprice created_by mainContent")
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Course.countDocuments();

    res.status(200).json({
      fetchdata,
      total,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getcourse = async (req, res) => {
  try {
    const { id } = req.params;
    const fetchcourse = await Course.findById(id);
    res.status(200).json(fetchcourse);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

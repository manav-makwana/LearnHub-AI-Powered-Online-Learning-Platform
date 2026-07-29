import Course from "../Models/course.js";
import User from "../Models/user.js";
import Purchase from "../Models/purchase.js";
import { GivePublicId, DeletePublicId } from "../util/CloudnaryDelete.js";
import { editSectionSchema } from "../../shared/validation/EditCourseSchema/EditCourseSchemaBackend.js";

export const addcourse = async (req, res) => {
  try {
    const {
      title,
      description,
      created_by,
      Oprice,
      Dprice,
      category,
      subCategory,
      mainContent,
      language,
      sections,
    } = req.body;

    const image = req.files?.image?.[0]?.path || "";
    const previewVideo = req.files?.previewVideo?.[0]?.path || "";

    const uploadedVideos = req.files?.videos || [];

    let parsedSections = [];
    try {
      parsedSections = sections ? JSON.parse(sections) : [];
    } catch (err) {
      throw new Error("Invalid sections format");
    }

    let videoIndex = 0;

    const courseVideos = parsedSections.map((section) => {
      const videos = section.videos.map((video) => {
        const file = uploadedVideos[videoIndex];

        if (!file) {
          throw new Error("Video file missing or order mismatch");
        }

        videoIndex++;

        return {
          title: video.title,
          lectureUrl: file?.path || "",
          duration: 0,
          order: video.order,
        };
      });

      return {
        sectionTitle: section.sectionTitle,
        sectionOrder: section.sectionOrder,
        videos,
      };
    });

    const newCourse = new Course({
      title,
      description,
      created_by,
      Oprice,
      Dprice,
      image,
      category,
      subCategory,
      mainContent,
      language,
      previewVideo,
      owner: req.user.id,
      courseVideos,
    });

    await newCourse.save();

    const user = await User.findById(req.user.id);
    user.courses.push(newCourse._id);
    await user.save();

    res.status(201).json({
      message: "Course created successfully",
      course: newCourse,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error creating course",
      error: error.message,
    });
  }
};

export const deletecourse = async (req, res) => {
  try {
    const { id, userid } = req.params;

    const user = await User.findById(userid);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.courses = user.courses.filter(
      (courseid) => courseid.toString() !== id,
    );

    await user.save();

    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error in deleting",
      error: error.message,
    });
  }
};

export const editcourseinfo = async (req, res) => {
  try {
    const { id } = req.params;
    const fetchcourse = await Course.findById(id);
    res.send(fetchcourse);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error in DB",
      error: error.message,
    });
  }
};

export const editcourse = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      created_by,
      Oprice,
      Dprice,
      category,
      subCategory,
      mainContent,
      language,
      sections,
    } = req.body;

    const videoMeta = req.body.videoMeta
      ? Array.isArray(req.body.videoMeta)
        ? req.body.videoMeta.map((meta) => JSON.parse(meta))
        : [JSON.parse(req.body.videoMeta)]
      : [];

    const oldCourse = await Course.findById(id);

    if (!oldCourse) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    const parsedSectionData = JSON.parse(sections);

    const sectionResult = editSectionSchema.safeParse(parsedSectionData);

    if (!sectionResult.success) {
      return res.status(400).json({
        success: false,
        errors: sectionResult.error.flatten().fieldErrors,
      });
    }

    if (!oldCourse.image && !req.files?.image?.length) {
      return res.status(400).json({
        success: false,
        message: "Course image is required",
      });
    }

    if (!oldCourse.previewVideo && !req.files?.previewVideo?.length) {
      return res.status(400).json({
        success: false,
        message: "Preview video is required",
      });
    }

    const uploadedVideos = req.files?.videos || [];

    for (const section of parsedSectionData) {
      for (const video of section.videos) {
        const hasExistingVideo = Boolean(video.lectureUrl);

        const hasUploadedVideo = videoMeta.some(
          (meta) =>
            meta.sectionOrder === section.sectionOrder &&
            meta.videoOrder === video.order,
        );

        if (!hasExistingVideo && !hasUploadedVideo) {
          return res.status(400).json({
            success: false,
            message: `Video "${video.title}" is missing.`,
          });
        }
      }
    }

    const image = req.files?.image?.[0]?.path || oldCourse.image;

    if (image === req.files?.image?.[0]?.path) {
      const publicId = GivePublicId(oldCourse.image);
      const result = await DeletePublicId(publicId);
      console.log(result.message);
    }

    const previewVideo =
      req.files?.previewVideo?.[0]?.path || oldCourse.previewVideo;

    if (previewVideo === req.files?.previewVideo?.[0]?.path) {
      const publicId = GivePublicId(oldCourse.previewVideo);
      const result = await DeletePublicId(publicId, "video");
      console.log(result.message);
    }

    let parsedSections = oldCourse.courseVideos;

    // handle section updates
    if (sections) {
      const sectionData = JSON.parse(sections);

      parsedSections = await Promise.all(
        sectionData.map(async (section) => {
          const oldSection = oldCourse.courseVideos.find(
            (sec) => sec.sectionOrder === section.sectionOrder,
          );

          const updatedVideos = await Promise.all(
            section.videos.map(async (video) => {
              const oldVideo = oldSection?.videos.find(
                (v) => v.order === video.order,
              );

              let lectureUrl = oldVideo?.lectureUrl || "";

              const fileIndex = videoMeta.findIndex(
                (meta) =>
                  meta.sectionOrder === section.sectionOrder &&
                  meta.videoOrder === video.order,
              );

              if (fileIndex !== -1) {
                if (lectureUrl) {
                  const publicId = GivePublicId(lectureUrl);
                  await DeletePublicId(publicId, "video");
                }

                lectureUrl = req.files.videos[fileIndex].path;
              }

              return {
                title: video.title,
                order: video.order,
                lectureUrl,
              };
            }),
          );

          return {
            sectionTitle: section.sectionTitle,
            sectionOrder: section.sectionOrder,
            videos: updatedVideos,
          };
        }),
      );
    }
    const updatecourse = await Course.findByIdAndUpdate(
      id,
      {
        title,
        description,
        created_by,
        Oprice,
        Dprice,
        image,
        category,
        subCategory,
        mainContent,
        language,
        previewVideo,
        courseVideos: parsedSections,
      },
      {
        new: true,
        timestamps: true,
        runValidators: true,
      },
    );

    res.status(201).json({
      success: true,
      message: "Course update successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const instructorinfo = async (req, res) => {
  try {
    const { id } = req.params;

    const fetchuser = await User.findById(id)
      .populate("courses")
      .populate("wishlist");

    res.json(fetchuser);
  } catch (error) {
    res.status(500).json({
      message: "Error in DB",
      error: error.message,
    });
  }
};

export const courseAllDetail = async (req, res) => {
  try {
    const courseList = req.body;

    if (!courseList) {
      return res
        .status(400)
        .json({ success: false, message: "Course List not found" });
    }

    let purchasecourseinfo = [];

    for (const id of courseList) {
      const purchase = await Purchase.findOne({ course_id: id });

      const onecourseinfo = await Course.findById(id);

      if (purchase) {
        const finalcourseinfo = {
          ...purchase.toObject(),
          course_id: onecourseinfo,
        };
        purchasecourseinfo.push(finalcourseinfo);
      } else {
        const finalcourseinfo = {
          course_id: onecourseinfo,
        };

        purchasecourseinfo.push(finalcourseinfo);
      }
    }

    return res.status(200).json({
      success: true,
      data: purchasecourseinfo,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

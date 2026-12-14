import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ObjectId } from "bson";

import "./AddCourseForm.css";
import api from "../../api/api";
import { data } from "../../../public/data";
import {
  courseSchema,
  sectionSchema,
} from "../../../../shared/validation/AddCourseSchema/courseSchemaFrontend";
import { uploadToS3 } from "../../utils/uploadToS3.js";
import { getVideoDuration } from "../../utils/getVideoDuration .js";
import { uploadLargeFileToS3 } from "../../utils/uploadLargeFileToS3.js";

const createEmptySection = (sectionOrder) => ({
  sectionTitle: "",
  sectionOrder,
  videos: [],
});

export default function AddCourseForm() {
  const navigate = useNavigate();

  // Generate the course ID once when the component mounts.
  const [courseId] = useState(() => new ObjectId().toString());

  // Course information.
  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    created_by: "",
    Oprice: "",
    Dprice: "",
    image: null,
    category: "",
    subCategory: "",
    mainContent: "",
    language: "",
    previewVideo: null,
  });

  // Course sections and their lecture videos.
  const [sections, setSections] = useState([createEmptySection(1)]);

  const [subCategories, setSubCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [uploadItems, setUploadItems] = useState([]);
  const [uploadStatus, setUploadStatus] = useState("");

  // Remove an error when the user changes the corresponding field.
  const clearFieldError = (fieldName) => {
    setErrors((prev) => {
      if (!prev[fieldName]) return prev;

      const updatedErrors = { ...prev };
      delete updatedErrors[fieldName];
      return updatedErrors;
    });
  };

  // Handle normal text, number, and file inputs.
  const handleChange = (event) => {
    const { name, value, type, files } = event.target;
    const fieldValue = type === "file" ? (files?.[0] ?? null) : value;

    setCourseData((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));

    clearFieldError(name);
  };

  // Handle category selection and update available subcategories.
  const handleCategoryChange = (event) => {
    const selectedCategory = event.target.value;
    const selected = data.find(
      (category) => category.name === selectedCategory,
    );

    setCourseData((prev) => ({
      ...prev,
      category: selectedCategory,
      subCategory: "",
    }));

    setSubCategories(selected?.sub ?? []);
    clearFieldError("category");
    clearFieldError("subCategory");
  };

  // Handle subcategory selection.
  const handleSubcategoryChange = (event) => {
    setCourseData((prev) => ({
      ...prev,
      subCategory: event.target.value,
    }));

    clearFieldError("subCategory");
  };

  // Convert Zod validation issues into an object usable by the form.
  const getValidationErrors = (validationError) => {
    const fieldErrors = {};

    validationError.issues.forEach((issue) => {
      const fieldName = issue.path.join(".");

      // Keep the first error for each field.
      if (!fieldErrors[fieldName]) {
        fieldErrors[fieldName] = issue.message;
      }
    });

    return fieldErrors;
  };

  // Validate course details before moving to the sections step.
  const handleNextStep = () => {
    const result = courseSchema.safeParse(courseData);

    if (!result.success) {
      setErrors(getValidationErrors(result.error));
      return;
    }

    setErrors({});
    setStep(2);
  };

  // Add a new empty section.
  const handleAddSection = () => {
    setSections((prev) => [...prev, createEmptySection(prev.length + 1)]);
  };

  // Delete a section and update the remaining section order.
  const handleDeleteSection = (sectionIndex) => {
    setSections((prev) =>
      prev
        .filter((_, index) => index !== sectionIndex)
        .map((section, index) => ({
          ...section,
          sectionOrder: index + 1,
        })),
    );

    setErrors((prev) => {
      const updatedErrors = {};

      Object.entries(prev).forEach(([key, value]) => {
        const [index, ...rest] = key.split(".");
        if (!/^\d+$/.test(index)) {
          updatedErrors[key] = value;
          return;
        }

        const oldIndex = Number(index);
        if (oldIndex < sectionIndex) {
          updatedErrors[key] = value;
        } else if (oldIndex > sectionIndex) {
          updatedErrors[`${oldIndex - 1}.${rest.join(".")}`] = value;
        }
      });

      return updatedErrors;
    });
  };

  // Update a section title.
  const handleSectionTitleChange = (sectionIndex, value) => {
    setSections((prev) =>
      prev.map((section, index) =>
        index === sectionIndex ? { ...section, sectionTitle: value } : section,
      ),
    );

    clearFieldError(`${sectionIndex}.sectionTitle`);
  };

  // Add a lecture video to a section.
  const handleAddVideo = (sectionIndex) => {
    setSections((prev) =>
      prev.map((section, index) => {
        if (index !== sectionIndex) return section;

        return {
          ...section,
          videos: [
            ...section.videos,
            {
              title: "",
              file: null,
              order: section.videos.length + 1,
            },
          ],
        };
      }),
    );
  };

  // Update a lecture video's title or selected file.
  const handleVideoChange = (sectionIndex, videoIndex, field, value) => {
    setSections((prev) =>
      prev.map((section, currentSectionIndex) => {
        if (currentSectionIndex !== sectionIndex) return section;

        return {
          ...section,
          videos: section.videos.map((video, currentVideoIndex) =>
            currentVideoIndex === videoIndex
              ? { ...video, [field]: value }
              : video,
          ),
        };
      }),
    );

    clearFieldError(`${sectionIndex}.videos.${videoIndex}.${field}`);
  };

  // Remove a lecture video and update the remaining video order.
  const handleRemoveVideo = (sectionIndex, videoIndex) => {
    setSections((prev) =>
      prev.map((section, currentSectionIndex) => {
        if (currentSectionIndex !== sectionIndex) return section;

        return {
          ...section,
          videos: section.videos
            .filter((_, index) => index !== videoIndex)
            .map((video, index) => ({
              ...video,
              order: index + 1,
            })),
        };
      }),
    );

    setErrors((prev) => {
      const updatedErrors = {};

      Object.entries(prev).forEach(([key, value]) => {
        const match = key.match(/^(\d+)\.videos\.(\d+)\.(.+)$/);

        if (!match) {
          updatedErrors[key] = value;
          return;
        }

        const [, section, video, field] = match;
        const currentSection = Number(section);
        const currentVideo = Number(video);

        if (currentSection !== sectionIndex || currentVideo < videoIndex) {
          updatedErrors[key] = value;
        } else if (currentVideo > videoIndex) {
          updatedErrors[
            `${currentSection}.videos.${currentVideo - 1}.${field}`
          ] = value;
        }
      });

      return updatedErrors;
    });
  };

  // Validate all form data before uploading files.
  const validateForm = () => {
    const courseResult = courseSchema.safeParse(courseData);
    const sectionResult = sectionSchema.safeParse(sections);

    const fieldErrors = {
      ...(courseResult.success ? {} : getValidationErrors(courseResult.error)),
      ...(sectionResult.success
        ? {}
        : getValidationErrors(sectionResult.error)),
    };

    setErrors(fieldErrors);

    return courseResult.success && sectionResult.success;
  };

  // detect for large and small file upload

  const uploadCourseFile = async (file, folder, fileId) => {
    if (!file) return null;

    const MULTIPART_THRESHOLD = 100 * 1024 * 1024;

    const onProgress = (percentage) => {
      setUploadItems((previous) =>
        previous.map((item) =>
          item.id === fileId ? { ...item, progress: percentage } : item,
        ),
      );
    };

    if (file.size >= MULTIPART_THRESHOLD) {
      return uploadLargeFileToS3(file, folder, onProgress);
    }

    return uploadToS3(file, folder, onProgress);
  };

  const totalUploadSize = uploadItems.reduce(
    (total, item) => total + item.size,
    0,
  );

  const uploadedSize = uploadItems.reduce(
    (total, item) => total + (item.size * item.progress) / 100,
    0,
  );

  const overallUploadProgress = totalUploadSize
    ? Math.round((uploadedSize / totalUploadSize) * 100)
    : 0;

  // Upload course files, build the API payload, and submit the course.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || !validateForm()) {
      return;
    }

    setLoading(true);
    setUploadStatus("Preparing files...");

    try {
      const courseFolder = `courses/${courseId}`;
      const lectureFolder = `${courseFolder}/lectures`;

      // Prepare all files for progress tracking.
      const lectureTasks = sections.flatMap((section, sectionIndex) =>
        section.videos.map((video, videoIndex) => ({
          id: `lecture-${sectionIndex}-${videoIndex}`,
          file: video.file,
        })),
      );

      const allTasks = [
        {
          id: "thumbnail",
          file: courseData.image,
        },
        {
          id: "preview",
          file: courseData.previewVideo,
        },
        ...lectureTasks,
      ];

      setUploadItems(
        allTasks
          .filter((task) => task.file)
          .map((task) => ({
            id: task.id,
            name: task.file.name,
            size: task.file.size,
            progress: 0,
          })),
      );

      // Upload thumbnail and preview video concurrently.
      setUploadStatus("Uploading course files...");

      const [imageKey, previewKey] = await Promise.all([
        uploadCourseFile(courseData.image, courseFolder, "thumbnail"),
        uploadCourseFile(courseData.previewVideo, courseFolder, "preview"),
      ]);

      // Upload lecture videos.
      const updatedSections = [];

      for (
        let sectionIndex = 0;
        sectionIndex < sections.length;
        sectionIndex++
      ) {
        const section = sections[sectionIndex];
        const uploadedVideos = [];

        for (
          let videoIndex = 0;
          videoIndex < section.videos.length;
          videoIndex++
        ) {
          const video = section.videos[videoIndex];

          setUploadStatus(`Uploading lecture: ${video.title}`);

          const duration = await getVideoDuration(video.file);

          const lectureKey = await uploadCourseFile(
            video.file,
            lectureFolder,
            `lecture-${sectionIndex}-${videoIndex}`,
          );

          uploadedVideos.push({
            title: video.title,
            lectureUrl: lectureKey,
            duration, 
            order: video.order,
          });
        }

        updatedSections.push({
          sectionTitle: section.sectionTitle,
          sectionOrder: section.sectionOrder,
          videos: uploadedVideos,
        });
      }

      // Submit course after all uploads finish.
      setUploadStatus("Saving course details...");

      const payload = {
        _id: courseId,
        ...courseData,
        image: imageKey,
        previewVideo: previewKey,
        courseVideos: updatedSections,
      };

      const response = await api.post("/instructor/addcourse", payload);

      alert(response.data.message);
      navigate("/instructor/dashboard");
    } catch (error) {
      console.error("Course upload failed:", error);
      console.error("Server response:", error.response?.data);

      alert(error.response?.data?.message || "Course upload failed.");
    } finally {
      setLoading(false);
      setUploadStatus("");
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <fieldset disabled={loading}>
          {/* STEP 1: COURSE DETAILS */}
          <div
            className="step1"
            style={{ display: step === 1 ? "block" : "none" }}
          >
            <h2 className="form-title">Course Details</h2>

            {/* Course title */}
            <div className="addform-group">
              <label htmlFor="title">Title:</label>
              <input
                id="title"
                type="text"
                name="title"
                value={courseData.title}
                placeholder="Enter course title"
                onChange={handleChange}
                required
              />
              {errors.title && <p className="error">{errors.title}</p>}
            </div>

            {/* Course description */}
            <div className="addform-group">
              <label htmlFor="description">Description:</label>
              <textarea
                id="description"
                name="description"
                value={courseData.description}
                placeholder="Enter course description"
                onChange={handleChange}
                required
              />
              {errors.description && (
                <p className="error">{errors.description}</p>
              )}
            </div>

            {/* Course creator */}
            <div className="addform-group">
              <label htmlFor="created_by">Created By:</label>
              <input
                id="created_by"
                type="text"
                name="created_by"
                value={courseData.created_by}
                placeholder="Hosted by"
                onChange={handleChange}
                required
              />
              {errors.created_by && (
                <p className="error">{errors.created_by}</p>
              )}
            </div>

            {/* Course thumbnail */}
            <div className="addform-group">
              <label htmlFor="image">Course Image:</label>
              <input
                id="image"
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                required
              />
              {errors.image && <p className="error">{errors.image}</p>}
            </div>

            {/* Course pricing */}
            <div className="form-row">
              <div className="addform-group">
                <label htmlFor="Oprice">Original Price:</label>
                <input
                  id="Oprice"
                  type="number"
                  name="Oprice"
                  value={courseData.Oprice}
                  placeholder="Enter original price"
                  onChange={handleChange}
                  required
                />
                {errors.Oprice && <p className="error">{errors.Oprice}</p>}
              </div>

              <div className="addform-group">
                <label htmlFor="Dprice">Discounted Price:</label>
                <input
                  id="Dprice"
                  type="number"
                  name="Dprice"
                  value={courseData.Dprice}
                  placeholder="Enter discounted price"
                  onChange={handleChange}
                  required
                />
                {errors.Dprice && <p className="error">{errors.Dprice}</p>}
              </div>
            </div>

            {/* Course category */}
            <div className="form-row">
              <div className="addform-group">
                <label htmlFor="category">Category:</label>
                <select
                  id="category"
                  name="category"
                  value={courseData.category}
                  onChange={handleCategoryChange}
                  required
                >
                  <option value="">Select Category</option>
                  {data.map((category) => (
                    <option key={category.name} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.category && <p className="error">{errors.category}</p>}
              </div>

              {/* Course subcategory */}
              <div className="addform-group">
                <label htmlFor="subCategory">Subcategory:</label>
                <select
                  id="subCategory"
                  name="subCategory"
                  value={courseData.subCategory}
                  onChange={handleSubcategoryChange}
                  required
                  disabled={!courseData.category}
                >
                  <option value="">Select Subcategory</option>
                  {subCategories.map((subcategory) => (
                    <option key={subcategory} value={subcategory}>
                      {subcategory}
                    </option>
                  ))}
                </select>
                {errors.subCategory && (
                  <p className="error">{errors.subCategory}</p>
                )}
              </div>
            </div>

            {/* Main course content */}
            <div className="addform-group">
              <label htmlFor="mainContent">Main Content:</label>
              <input
                id="mainContent"
                type="text"
                name="mainContent"
                value={courseData.mainContent}
                placeholder="Enter the main course content"
                onChange={handleChange}
                required
              />
              {errors.mainContent && (
                <p className="error">{errors.mainContent}</p>
              )}
            </div>

            {/* Course language */}
            <div className="addform-group">
              <label htmlFor="language">Language:</label>
              <input
                id="language"
                type="text"
                name="language"
                value={courseData.language}
                placeholder="Enter course language"
                onChange={handleChange}
                required
              />
              {errors.language && <p className="error">{errors.language}</p>}
            </div>

            {/* Preview video */}
            <div className="addform-group">
              <label htmlFor="previewVideo">Preview Video:</label>
              <input
                id="previewVideo"
                type="file"
                name="previewVideo"
                accept="video/*"
                onChange={handleChange}
                required
              />
              {errors.previewVideo && (
                <p className="error">{errors.previewVideo}</p>
              )}
            </div>
          </div>

          {/* STEP 2: COURSE SECTIONS */}
          <div
            className="step2"
            style={{ display: step === 2 ? "block" : "none" }}
          >
            <h2 className="coursesectionH">Course Sections</h2>

            {sections.map((section, sectionIndex) => (
              <div
                key={sectionIndex}
                className={`section-box ${
                  errors[`${sectionIndex}.videos`] ||
                  errors[`${sectionIndex}.sectionTitle`]
                    ? "input-error"
                    : ""
                }`}
              >
                <div className="section-header">
                  <span className="secIndex">{sectionIndex + 1}</span>

                  <div className="section-title-wrapper">
                    <input
                      type="text"
                      className={`sectioninput ${
                        errors[`${sectionIndex}.sectionTitle`]
                          ? "input-error"
                          : ""
                      }`}
                      placeholder="Section Title"
                      value={section.sectionTitle}
                      onChange={(event) =>
                        handleSectionTitleChange(
                          sectionIndex,
                          event.target.value,
                        )
                      }
                    />

                    {errors[`${sectionIndex}.sectionTitle`] && (
                      <p className="error">
                        {errors[`${sectionIndex}.sectionTitle`]}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="secdelete-btn"
                    onClick={() => handleDeleteSection(sectionIndex)}
                    disabled={sections.length === 1}
                  >
                    Delete
                  </button>
                </div>

                <button
                  type="button"
                  className="addbutton"
                  onClick={() => handleAddVideo(sectionIndex)}
                >
                  Add Video
                </button>

                {errors[`${sectionIndex}.videos`] && (
                  <p className="error">{errors[`${sectionIndex}.videos`]}</p>
                )}

                {section.videos.map((video, videoIndex) => (
                  <div key={videoIndex} className="video-row">
                    <span className="videoIndex">{videoIndex + 1}</span>

                    <div className="video-input-group">
                      <input
                        type="text"
                        className={`sectionvideo ${
                          errors[`${sectionIndex}.videos.${videoIndex}.title`]
                            ? "input-error"
                            : ""
                        }`}
                        placeholder="Video Title"
                        value={video.title}
                        onChange={(event) =>
                          handleVideoChange(
                            sectionIndex,
                            videoIndex,
                            "title",
                            event.target.value,
                          )
                        }
                      />

                      {errors[`${sectionIndex}.videos.${videoIndex}.title`] && (
                        <p className="error">
                          {errors[`${sectionIndex}.videos.${videoIndex}.title`]}
                        </p>
                      )}
                    </div>

                    <div className="video-input-group">
                      <input
                        type="file"
                        accept="video/*"
                        className={`sectionvideo ${
                          errors[`${sectionIndex}.videos.${videoIndex}.file`]
                            ? "input-error"
                            : ""
                        }`}
                        onChange={(event) =>
                          handleVideoChange(
                            sectionIndex,
                            videoIndex,
                            "file",
                            event.target.files?.[0] ?? null,
                          )
                        }
                      />

                      {errors[`${sectionIndex}.videos.${videoIndex}.file`] && (
                        <p className="error">
                          {errors[`${sectionIndex}.videos.${videoIndex}.file`]}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      className="vidremove-btn"
                      onClick={() =>
                        handleRemoveVideo(sectionIndex, videoIndex)
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ))}

            <button
              type="button"
              className="addbutton"
              onClick={handleAddSection}
            >
              Add Section
            </button>

            {errors[""] && <p className="error">{errors[""]}</p>}
          </div>
        </fieldset>

        {loading && uploadItems.length > 0 && (
          <div className="upload-progress-container">
            <div className="upload-progress-header">
              <h3>Uploading Course</h3>
              <span>{overallUploadProgress}%</span>
            </div>

            <div
              className="upload-progress-track"
              role="progressbar"
              aria-label="Overall upload progress"
              aria-valuenow={overallUploadProgress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="upload-progress-fill"
                style={{
                  width: `${overallUploadProgress}%`,
                }}
              />
            </div>

            <p className="upload-status">{uploadStatus}</p>

            <div className="upload-file-list">
              {uploadItems.map((item) => (
                <div className="upload-file-item" key={item.id}>
                  <div className="upload-file-info">
                    <span className="upload-file-name">{item.name}</span>

                    <span className="upload-file-percentage">
                      {item.progress}%
                    </span>
                  </div>

                  <div
                    className="upload-file-track"
                    role="progressbar"
                    aria-label={`${item.name} upload progress`}
                    aria-valuenow={item.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="upload-file-fill"
                      style={{
                        width: `${item.progress}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FORM NAVIGATION */}
        <div className="formbuttons">
          {step === 1 && (
            <>
              <button
                type="button"
                className="nextform-btn"
                onClick={handleNextStep}
                disabled={loading}
              >
                Next
              </button>

              <button
                type="button"
                className="backform-btn"
                onClick={() => navigate("/instructor/dashboard")}
                disabled={loading}
              >
                Back
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                className="prevform-btn"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                Prev
              </button>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Submitting..." : "Submit"}
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}

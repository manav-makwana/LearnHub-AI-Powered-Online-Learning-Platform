import "./EditCourseForm.css";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { data } from "../../../public/data";
import React from "react";
import {
  editCourseSchema,
  editSectionSchema,
} from "../../../../shared/validation/EditCourseSchema/EditCourseSchemaFrontend";
import { uploadToS3 } from "../../utils/uploadToS3";
import { getVideoDuration } from "../../utils/getVideoDuration .js";

export default function EditCourseForm() {
  // extract id from URL
  const { id: course_id } = useParams();
  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    created_by: "",
    Oprice: "",
    Dprice: "",
    image: undefined,
    category: "",
    subCategory: "",
    mainContent: "",
    language: "",
    previewVideo: undefined,
  });

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [oldImage, setOldImage] = useState(null);
  const [oldVideo, setOldVideo] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // fetch course detail from backend
  const fetchCourse = async () => {
    try {
      const res = await api.get(`/instructor/editcourse/${course_id}`);

      const course = res.data;
      setCourseData({
        title: course.title,
        description: course.description,
        created_by: course.created_by,
        Oprice: course.Oprice,
        Dprice: course.Dprice,
        image: null,
        category: course.category,
        subCategory: course.subCategory,
        mainContent: course.mainContent,
        language: course.language,
        previewVideo: null,
      });

      setOldImage(course.image);
      setOldVideo(course.previewVideo);

      const formattedSections = course.courseVideos.map((section) => ({
        _id: section._id,
        sectionTitle: section.sectionTitle,
        sectionOrder: section.sectionOrder,
        videos: section.videos.map((video) => ({
          _id: video._id,
          title: video.title,
          order: video.order,
          lectureUrl: video.lectureUrl,
          file: null,
        })),
      }));

      setSections(formattedSections);

      const selected = data.find((cat) => cat.name === course.category);
      setSubCategories(selected ? selected.sub : []);
    } catch (error) {
      setLoading(false);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [course_id]);

  // form handle input fileds
  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    setCourseData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }));
  };

  // handle category change
  const handleCategoryChange = (e) => {
    const value = e.target.value;

    const selected = data.find((cat) => cat.name === value);

    setCourseData((prev) => ({
      ...prev,
      category: value,
      subCategory: "",
    }));

    setSubCategories(selected ? selected.sub : []);
  };

  // handle subcategory
  const handlesubcategory = (e) => {
    const value = e.target.value;
    setCourseData((prev) => ({
      ...prev,
      subCategory: value,
    }));
  };

  // add section
  const addSection = () => {
    setSections([
      ...sections,
      {
        sectionTitle: "",
        sectionOrder: sections.length + 1,
        videos: [],
      },
    ]);
  };

  // add video
  const addVideo = (sectionIndex) => {
    const updated = [...sections];
    updated[sectionIndex].videos.push({
      title: "",
      file: null,
      order: updated[sectionIndex].videos.length + 1,
      lectureUrl: "",
    });
    setSections(updated);
  };

  // update section title
  const updateSectionTitle = (index, value) => {
    const updated = [...sections];
    updated[index].sectionTitle = value;
    setSections(updated);
  };

  // upadte video title and file
  const updateVideo = (sIndex, vIndex, field, value) => {
    const updated = [...sections];
    updated[sIndex].videos[vIndex][field] = value;
    setSections(updated);
  };

  // section delte
  const sectiondelete = (secIndex) => {
    const updated = sections
      .filter((_, index) => index !== secIndex)
      .map((section, index) => ({
        ...section,
        sectionOrder: index + 1,
      }));

    setSections(updated);
  };

  // video remove from section
  const videoremove = (sIndex, vIndex) => {
    const updated = [...sections];
    updated[sIndex].videos = updated[sIndex].videos
      .filter((_, index) => index !== vIndex)
      .map((video, index) => ({
        ...video,
        order: index + 1,
      }));

    setSections(updated);
  };

  // hansdle submit
  const handelsubmit = async (e) => {
    e.preventDefault();

    const courseResult = editCourseSchema.safeParse(courseData);
    const sectionResult = editSectionSchema.safeParse(sections);

    if (!courseResult.success || !sectionResult.success) {
      const validationErrors = {};

      if (!courseResult.success) {
        courseResult.error.issues.forEach((err) => {
          validationErrors[err.path.join(".")] = err.message;
        });
      }

      if (!sectionResult.success) {
        sectionResult.error.issues.forEach((err) => {
          validationErrors[err.path.join(".")] = err.message;
        });
      }

      setErrors(validationErrors);
      return;
    }

    setErrors({});

    try {
      setLoading(true);

      let image = oldImage;
      let previewVideo = oldVideo;

      // upload new thumbnail
      if (courseData.image instanceof File) {
        image = await uploadToS3(
          courseData.image,
          `courses/${course_id}`,
          "thumbnail",
        );
      }

      // upload new preview
      if (courseData.previewVideo instanceof File) {
        previewVideo = await uploadToS3(
          courseData.previewVideo,
          `courses/${course_id}`,
          "preview",
        );
      }

      const updatedSections = [];

      for (const section of sections) {
        const updatedVideos = [];

        for (const video of section.videos) {
          let lectureUrl = video.lectureUrl;

          let duration = video.duration || 0;

          if (video.file instanceof File) {
            duration = await getVideoDuration(video.file);

            lectureUrl = await uploadToS3(
              video.file,
              `courses/${course_id}/lectures`,
              video._id,
            );
          }

          updatedVideos.push({
            _id: video._id,
            title: video.title,
            order: video.order,
            duration,
            lectureUrl,
          });
        }

        updatedSections.push({
          _id: section._id,
          sectionTitle: section.sectionTitle,
          sectionOrder: section.sectionOrder,
          videos: updatedVideos,
        });
      }

      const payload = {
        title: courseData.title,
        description: courseData.description,
        created_by: courseData.created_by,
        Oprice: courseData.Oprice,
        Dprice: courseData.Dprice,
        category: courseData.category,
        subCategory: courseData.subCategory,
        mainContent: courseData.mainContent,
        language: courseData.language,
        image,
        previewVideo,
        courseVideos: updatedSections,
      };

      const res = await api.put(`/instructor/editcourse/${course_id}`, payload);

      alert(res.data.message);

      navigate(`/showpage/${course_id}`);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="form-container">
        <form onSubmit={handelsubmit} encType="multipart/form-data">
          <fieldset disabled={loading}>
            <div
              style={{ display: step === 1 ? "block" : "none" }}
              className="step1"
            >
              <h2 className="form-title">Course Details</h2>
              <div className="editform-group">
                <label htmlFor="title">Title : </label>
                <input
                  type="text"
                  name="title"
                  value={courseData.title}
                  id="title"
                  placeholder="enter a title"
                  onChange={handleChange}
                  required
                />
                {errors.title && <p className="error">{errors.title}</p>}
              </div>

              <div className="editform-group">
                <label htmlFor="description">Description : </label>
                <input
                  type="text"
                  value={courseData.description}
                  placeholder="enter a description"
                  name="description"
                  onChange={handleChange}
                  required
                />
                {errors.description && (
                  <p className="error">{errors.description}</p>
                )}
              </div>

              <div className="editform-group">
                <label htmlFor="createdby">Created By : </label>
                <input
                  type="text"
                  value={courseData.created_by}
                  placeholder="Hosted By"
                  name="created_by"
                  onChange={handleChange}
                  required
                />
                {errors.created_by && (
                  <p className="error">{errors.created_by}</p>
                )}
              </div>

              <div className="editform-group">
                <label>Current Image : </label>
                {oldImage && (
                  <div className="image-wrapper">
                    <img
                      src={`${import.meta.env.VITE_CLOUDFRONT_URL}/${oldImage}`}
                      alt="Course"
                      className="preview-image"
                    />
                  </div>
                )}
              </div>

              <div className="editform-group">
                <label htmlFor="image">image : </label>
                <input
                  type="file"
                  name="image"
                  id="image"
                  onChange={handleChange}
                  accept="image/*"
                />
              </div>

              <div className="form-row">
                <div className="editform-group">
                  <label htmlFor="Oprice">Original price : </label>
                  <input
                    type="number"
                    name="Oprice"
                    id="Oprice"
                    placeholder="enter a Original Price"
                    value={courseData.Oprice}
                    onChange={handleChange}
                    required
                  />
                  {errors.Oprice && <p className="error">{errors.Oprice}</p>}
                </div>

                <div className="editform-group">
                  <label htmlFor="Dprice">Discounted price : </label>
                  <input
                    type="number"
                    name="Dprice"
                    id="Dprice"
                    placeholder="enter a Discounted Price"
                    value={courseData.Dprice}
                    onChange={handleChange}
                    required
                  />
                  {errors.Dprice && <p className="error">{errors.Dprice}</p>}
                </div>
              </div>

              <div className="form-row">
                <div className="editform-group">
                  <label htmlFor="category">Category :</label>
                  <select
                    name="category"
                    value={courseData.category}
                    onChange={handleCategoryChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {data.map((cat, index) => (
                      <option key={index} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="editform-group">
                  <label htmlFor="subCategory">Sub-Category :</label>
                  <select
                    name="subCategory"
                    value={courseData.subCategory}
                    onChange={handlesubcategory}
                    required
                  >
                    <option value="">Select SubCategory</option>
                    {subCategories.map((sub, index) => (
                      <option key={index} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="editform-group">
                <label htmlFor="mainContent">Main-content :</label>
                <input
                  type="text"
                  value={courseData.mainContent}
                  name="mainContent"
                  id="mainContent"
                  placeholder="Enter a mainContent"
                  onChange={handleChange}
                  required
                />
                {errors.created_by && (
                  <p className="error">{errors.mainContent}</p>
                )}
              </div>

              <div className="editform-group">
                <label htmlFor="language">Language : </label>
                <input
                  type="text"
                  value={courseData.language}
                  name="language"
                  id="language"
                  placeholder="Enter a language"
                  onChange={handleChange}
                  required
                />
                {errors.language && <p className="error">{errors.language}</p>}
              </div>

              <div className="editform-group">
                <label>Current PrevidewVideo : </label>
                {oldVideo && (
                  <div className="video-wrapper">
                    <video
                      className="preview-video"
                      src={`${import.meta.env.VITE_CLOUDFRONT_URL}/${oldVideo}`}
                      controls
                    />
                  </div>
                )}
              </div>

              <div className="editform-group">
                <label htmlFor="video">Preview Video : </label>
                <input
                  type="file"
                  name="previewVideo"
                  id="video"
                  onChange={handleChange}
                  accept="video/*"
                />
              </div>
            </div>

            <div
              style={{ display: step === 2 ? "block" : "none" }}
              className="step2"
            >
              <h3 className="course-sections-title">Course Sections</h3>
              {sections.map((section, sIndex) => (
                <div
                  key={sIndex}
                  className={`section-box ${
                    errors[`${sIndex}.videos`] ||
                    errors[`${sIndex}.sectionTitle`]
                      ? "input-error"
                      : ""
                  }`}
                >
                  <React.Fragment key={sIndex}>
                    <div className="mainheading">Section {sIndex + 1} </div>
                    <div className="section-header">
                      <div>
                        <span className="sectionIndex">{sIndex + 1}</span>
                        <input
                          value={section.sectionTitle}
                          placeholder="Section title"
                          className={
                            errors[`${sIndex}.sectionTitle`]
                              ? "input-error"
                              : ""
                          }
                          onChange={(e) =>
                            updateSectionTitle(sIndex, e.target.value)
                          }
                        />

                        {errors[`${sIndex}.sectionTitle`] && (
                          <p className="error">
                            {errors[`${sIndex}.sectionTitle`]}
                          </p>
                        )}
                      </div>
                      <div className="section-actions">
                        <button
                          type="button"
                          className="add-video-btn"
                          onClick={() => addVideo(sIndex)}
                          disabled={loading}
                        >
                          Add Video
                        </button>
                        {errors[`${sIndex}.videos`] && (
                          <p className="error">{errors[`${sIndex}.videos`]}</p>
                        )}
                        <button
                          type="button"
                          className="delete-section-btn"
                          onClick={() => sectiondelete(sIndex)}
                          disabled={loading}
                        >
                          🗑 Delete Section
                        </button>
                      </div>
                    </div>
                  </React.Fragment>
                  <hr />

                  {section.videos.map((video, vIndex) => (
                    <React.Fragment key={vIndex}>
                      <div className="mainheading">Video {vIndex + 1} </div>
                      <div key={vIndex} className="vidoes-section">
                        <div className="videos-header">
                          <div>
                            <span className="videoIndex">{vIndex + 1}</span>
                            <input
                              value={video.title}
                              placeholder="Video title"
                              className={
                                errors[`${sIndex}.videos.${vIndex}.title`]
                                  ? "input-error"
                                  : ""
                              }
                              onChange={(e) =>
                                updateVideo(
                                  sIndex,
                                  vIndex,
                                  "title",
                                  e.target.value,
                                )
                              }
                            />

                            {errors[`${sIndex}.videos.${vIndex}.title`] && (
                              <p className="error">
                                {errors[`${sIndex}.videos.${vIndex}.title`]}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => videoremove(sIndex, vIndex)}
                            className="remove-video-btn"
                            disabled={loading}
                          >
                            ✖ Remove
                          </button>
                        </div>

                        {video.lectureUrl && (
                          <div className="video-card">
                            <video
                              src={`${import.meta.env.VITE_CLOUDFRONT_URL}/${video.lectureUrl}`}
                              controls
                            />
                          </div>
                        )}

                        <div className="video-inputs">
                          <label htmlFor="newvideo">Upload new video : </label>
                          <input
                            type="file"
                            accept="video/*"
                            id={`newvideo-${sIndex}-${vIndex}`}
                            className={
                              errors[`${sIndex}.videos.${vIndex}.file`]
                                ? "input-error"
                                : ""
                            }
                            onChange={(e) =>
                              updateVideo(
                                sIndex,
                                vIndex,
                                "file",
                                e.target.files[0],
                              )
                            }
                          />

                          {errors[`${sIndex}.videos.${vIndex}.file`] && (
                            <p className="error">
                              {errors[`${sIndex}.videos.${vIndex}.file`]}
                            </p>
                          )}
                        </div>
                      </div>
                      <hr />
                    </React.Fragment>
                  ))}
                </div>
              ))}

              <button
                type="button"
                onClick={addSection}
                className="add-section-btn"
                disabled={loading}
              >
                Add Section
              </button>
              {errors[""] && <p className="error">{errors[""]}</p>}
            </div>
          </fieldset>

          <div className="formbuttons">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={loading}
                className="prevform-btn"
              >
                Prev
              </button>
            )}

            {step === 1 && (
              <>
                <button
                  type="button"
                  className="nextform-btn"
                  onClick={() => setStep(2)}
                  disabled={loading}
                >
                  Next
                </button>
                <button
                  type="button"
                  className="backform-btn"
                  onClick={() => navigate(`/showpage/${course_id}`)}
                >
                  Back
                </button>
              </>
            )}
          </div>

          {step === 2 && (
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Updating..." : "Update Course"}
            </button>
          )}
        </form>
      </div>
    </>
  );
}

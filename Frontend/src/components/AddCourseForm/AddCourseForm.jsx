import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AddCourseForm.css";
import api from "../../api/api";
import { data } from "../../../public/data";
import {
  courseSchema,
  sectionSchema,
} from "../../../../shared/validation/AddCourseSchema/courseSchemaFrontend";
import { uploadToS3 } from "../../utils/uploadToS3.js";
import { getVideoDuration } from "../../utils/getVideoDuration .js";
import { ObjectId } from "bson";

export default function AddCourseForm() {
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
  const [sections, setSections] = useState([
    {
      sectionTitle: "",
      sectionOrder: 1,
      videos: [],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [subCategories, setSubCategories] = useState([]);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const courseId = new ObjectId().toString();

  // handle form input fileds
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

  // handle subcategory change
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

  // add video inside section
  const addVideo = (sectionIndex) => {
    const updated = [...sections];
    updated[sectionIndex].videos.push({
      title: "",
      file: null,
      order: updated[sectionIndex].videos.length + 1,
    });
    setSections(updated);
  };

  // update section title
  const updateSectionTitle = (index, value) => {
    const updated = [...sections];
    updated[index].sectionTitle = value;
    setSections(updated);
  };

  // update video
  const updateVideo = (sIndex, vIndex, field, value) => {
    const updated = [...sections];
    updated[sIndex].videos[vIndex][field] = value;
    setSections(updated);
  };

  // handle submit
  const handelsubmit = async (e) => {
    e.preventDefault();

    const courseResult = courseSchema.safeParse(courseData);
    const sectionResult = sectionSchema.safeParse(sections);

    if (!courseResult.success || !sectionResult.success) {
      const fieldErrors = {};

      if (!courseResult.success) {
        courseResult.error.issues.forEach((err) => {
          fieldErrors[err.path.join(".")] = err.message;
        });
      }

      if (!sectionResult.success) {
        sectionResult.error.issues.forEach((err) => {
          fieldErrors[err.path.join(".")] = err.message;
        });
      }

      setErrors(fieldErrors);
      console.log(fieldErrors);
      
      alert("some thing went wrong please check and try again!");
      return;
    }

    setErrors({});

    try {
      setLoading(true);

      // Upload image
      const imageKey = await uploadToS3(
        courseData.image,
        `courses/${courseId}`,
      );

      // Upload preview video
      const previewKey = await uploadToS3(
        courseData.previewVideo,
        `courses/${courseId}`,
      );

      // Upload lecture videos
      const updatedSections = [];

      for (const section of sections) {
        const videos = [];

        for (const video of section.videos) {
          // Get duration before upload
          const duration = await getVideoDuration(video.file);


          // Upload to S3
          const lectureKey = await uploadToS3(
            video.file,
            `courses/${courseId}/lectures`,
          );

          videos.push({
            title: video.title,
            lectureUrl: lectureKey,
            duration: duration,
            order: video.order,
          });
        }
 -
        updatedSections.push({
          sectionTitle: section.sectionTitle,
          sectionOrder: section.sectionOrder,
          videos,
        });
      }

      // Final payload (JSON)
      const payload = {
        _id: String(courseId),
        ...courseData,
        image: imageKey,
        previewVideo: previewKey,
        courseVideos: updatedSections,
      };
      console.log(payload);
      
      const res = await api.post("/instructor/addcourse", payload);
      alert(res.data.message);
      setLoading(false);
      navigate("/instructor/dashboard");
    } catch (error) {
      console.log(error.response?.data);
      console.log(error.response?.status);
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  // handle delete section
  const sectiondelete = (secIndex) => {
    const updated = sections.filter((_, index) => index !== secIndex);

    const newupdated = updated.map((section, index) => ({
      ...section,
      sectionOrder: index + 1,
    }));

    setSections(newupdated);
  };

  // handle remove video from section
  const videoremove = (sIndex, vIndex) => {
    const updated = [...sections];
    updated.forEach((section, index) => {
      if (index === sIndex) {
        section.videos = section.videos
          .filter((_, index) => index !== vIndex)
          .map((video, index) => ({
            ...video,
            order: index + 1,
          }));
      }
    });
    setSections(updated);
  };

  return (
    <>
      <div className="form-container">
        {loading && <div className="loading-overlay"></div>}
        <form onSubmit={handelsubmit} encType="multipart/form-data">
          <fieldset disabled={loading}>
            <div
              className="step1"
              style={{ display: step === 1 ? "block" : "none" }}
            >
              <h2 className="form-title">Course Details</h2>
              <div className="addform-group">
                {/* title */}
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

              {/* description */}
              <div className="addform-group">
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

              {/* created by */}
              <div className="addform-group">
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

              {/* image */}
              <div className="addform-group">
                <label htmlFor="image">image : </label>
                <input
                  type="file"
                  name="image"
                  id="image"
                  onChange={handleChange}
                  required
                  accept="image/*"
                />
                {errors.image && <p className="error">{errors.image}</p>}
              </div>

              {/* original and discounted price */}
              <div className="form-row">
                <div className="addform-group">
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

                <div className="addform-group">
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

              {/* category */}
              <div className="form-row">
                <div className="addform-group">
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

                {/* subcategory */}
                <div className="addform-group">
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

              {/* main content */}
              <div className="addform-group">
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

              {/* language */}
              <div className="addform-group">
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

              {/* preview video */}
              <div className="addform-group">
                <label htmlFor="video">Preview Video : </label>
                <input
                  type="file"
                  name="previewVideo"
                  id="video"
                  accept="video/*"
                  onChange={handleChange}
                  required
                />
                {errors.previewVideo && (
                  <p className="error">{errors.previewVideo}</p>
                )}
              </div>
            </div>

            {/* course section part */}
            <div
              className="step2"
              style={{ display: step === 2 ? "block" : "none" }}
            >
              <h3 className="coursesectionH">Course Sections</h3>

              {/* section */}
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
                  <div className="section-header">
                    <span className="secIndex">{sIndex + 1}</span>

                    <div className="section-title-wrapper">
                      <input
                        placeholder="Section Title"
                        value={section.sectionTitle}
                        className={`sectioninput ${
                          errors[`${sIndex}.sectionTitle`] ? "input-error" : ""
                        }`}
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

                    <button
                      type="button"
                      className="secdelete-btn"
                      onClick={() => sectiondelete(sIndex)}
                    >
                      🗑 Delete
                    </button>
                  </div>

                  <button
                    type="button"
                    className="addbutton"
                    onClick={() => addVideo(sIndex)}
                  >
                    Add Video
                  </button>

                  {/* Show section videos error */}
                  {errors[`${sIndex}.videos`] && (
                    <p className="error">{errors[`${sIndex}.videos`]}</p>
                  )}

                  {section.videos.map((video, vIndex) => (
                    <div key={vIndex} className="video-row">
                      <span className="videoIndex">{vIndex + 1}</span>

                      <div className="video-input-group">
                        <input
                          placeholder="Video Title"
                          value={video.title}
                          className={`sectionvideo ${
                            errors[`${sIndex}.videos.${vIndex}.title`]
                              ? "input-error"
                              : ""
                          }`}
                          onChange={(e) =>
                            updateVideo(sIndex, vIndex, "title", e.target.value)
                          }
                        />

                        {errors[`${sIndex}.videos.${vIndex}.title`] && (
                          <p className="error">
                            {errors[`${sIndex}.videos.${vIndex}.title`]}
                          </p>
                        )}
                      </div>

                      <div className="video-input-group">
                        <input
                          type="file"
                          accept="video/*"
                          className={`sectionvideo ${
                            errors[`${sIndex}.videos.${vIndex}.file`]
                              ? "input-error"
                              : ""
                          }`}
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

                      <button
                        type="button"
                        className="vidremove-btn"
                        onClick={() => videoremove(sIndex, vIndex)}
                      >
                        ✖ Remove
                      </button>
                    </div>
                  ))}
                </div>
              ))}

              <button
                type="button"
                className="addbutton"
                onClick={addSection}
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
                className="prevform-btn"
                type="button"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                Prev
              </button>
            )}
            {step === 1 && (
              <>
                <button
                  className="nextform-btn"
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={loading}
                >
                  Next
                </button>
                <button
                  className="backform-btn"
                  type="button"
                  onClick={() => navigate(`/instructor/dashboard`)}
                >
                  Back
                </button>
              </>
            )}
          </div>
          {step === 2 && (
            <div>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          )}
        </form>
      </div>
    </>
  );
}

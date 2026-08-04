import { useState } from "react";
import "./CourseContent.css";
import { FaChevronDown, FaChevronUp, FaPlayCircle } from "react-icons/fa";

export default function CourseContent({ sections = [] }) {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (index) => {
    setOpenSection(openSection === index ? null : index);
  };

  // Format seconds -> "1h 20m" or "15m 30s"
  const formatDuration = (seconds = 0) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }

    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }

    return `${secs}s`;
  };

  // Total lectures
  const totalLectures = sections.reduce(
    (acc, section) => acc + section.videos.length,
    0
  );

  // Total course duration
  const totalDuration = sections.reduce((acc, section) => {
    return (
      acc +
      section.videos.reduce(
        (sum, video) => sum + (video.duration || 0),
        0
      )
    );
  }, 0);

  // Section duration
  const getSectionDuration = (section) => {
    const duration = section.videos.reduce(
      (sum, video) => sum + (video.duration || 0),
      0
    );

    return formatDuration(duration);
  };

  return (
    <div className="coursecontent-container">

      <h2>Course Content</h2>

      <div className="coursecontent-summary">
        {sections.length} Sections • {totalLectures} Lectures •{" "}
        {formatDuration(totalDuration)}
      </div>

      {sections.map((section, index) => (
        <div className="coursecontent-card" key={index}>
          <div
            className="coursecontent-header"
            onClick={() => toggleSection(index)}
          >
            <div>
              <h3>{section.sectionTitle}</h3>

              <span>
                {section.videos.length} Lectures •{" "}
                {getSectionDuration(section)}
              </span>
            </div>

            {openSection === index ? (
              <FaChevronUp />
            ) : (
              <FaChevronDown />
            )}
          </div>

          {openSection === index && (
            <div className="coursecontent-videos">
              {section.videos.map((video, i) => (
                <div
                  className="coursecontent-video"
                  key={i}
                >
                  <div className="coursecontent-video-left">
                    <FaPlayCircle />
                    <span>{video.title}</span>
                  </div>

                  <span className="coursecontent-video-duration">
                    {formatDuration(video.duration)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
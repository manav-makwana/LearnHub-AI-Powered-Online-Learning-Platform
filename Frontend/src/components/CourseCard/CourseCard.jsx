import "./CourseCard.css";

// simple cousecard component for explore page
const CourseCard = ({ course }) => {
  return (
    <div className="explorecourse-card">
      <div className="exploreimage-wrapper">
        <img
          src={
            course.image
              ? `https://d135a7isassvsr.cloudfront.net/${course.image}`
              : null
          }
          alt={course.title}
          className="explorecourse-image"
        />
        <span className="exploreplatform-badge">{course.created_by}</span>
      </div>

      <div className="explorecourse-content">
        <h3 className="explorecourse-title">{course.title}</h3>

        <p className="explorecourse-author">{course.created_by}</p>
        <p className="explorecourse-author">{course.mainContent}</p>
        <p className="explorecourse-author">{course.description}</p>

        <div className="exploreprice-section">
          <span className="explorecurrent-price">₹{course.Dprice}</span>
          <span className="exploreold-price">₹{course.Oprice}</span>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;

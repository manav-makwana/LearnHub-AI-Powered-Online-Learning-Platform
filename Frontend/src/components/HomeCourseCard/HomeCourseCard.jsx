import "./HomeCourseCard.css";

// course card for home page
const HomeCourseCard = ({ course }) => {
  return (
    <div className="homecourse-card">
      <div className="homeimage-wrapper">
        <img
          src={
            course.image
              ? `https://d135a7isassvsr.cloudfront.net/${course.image}`
              : null
          }
          alt={course.title}
          className="homecourse-image"
        />
        <span className="homeplatform-badge">{course.created_by}</span>
      </div>

      <div className="homecourse-content">
        <h3 className="homecourse-title">{course.title}</h3>

        <p className="homecourse-author">{course.created_by}</p>
        <p className="homecourse-author">{course.mainContent}</p>
        <p className="homecourse-author">{course.description}</p>

        <div className="homeprice-section">
          <span className="homecurrent-price">₹{course.Dprice}</span>
          <span className="homeold-price">₹{course.Oprice}</span>
        </div>
      </div>
    </div>
  );
};

export default HomeCourseCard;

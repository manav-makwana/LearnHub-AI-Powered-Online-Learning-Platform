import { useState } from "react";
import api from "../../api/api";
import "./CommentBox.css";

export default function CommentBox({ course_id, oncomplete }) {
  const [formdata, setFormdata] = useState({
    review: "",
    rating: 5,
  });

  // handle input fileds
  let handlechange = (e) => {
    setFormdata((prevstate) => ({
      ...prevstate,
      [e.target.name]: e.target.value,
    }));
  };

  // jandle review submit
  let handlesubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/review/addreview/${course_id}`, formdata);
      setFormdata({
        review: "",
        rating: 5,
      });
      oncomplete();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="comment-container">
      <h3>Leave a Comment</h3>
      <div className="comment-section">
        <form onSubmit={handlesubmit}>
          <div className="form-group">
            <label htmlFor="rating">Rating :</label>
            <select
              id="rating"
              name="rating"
              value={formdata.rating}
              onChange={handlechange}
              required
            >
              <option value="5">★★★★★ (5)</option>
              <option value="4">★★★★☆ (4)</option>
              <option value="3">★★★☆☆ (3)</option>
              <option value="2">★★☆☆☆ (2)</option>
              <option value="1">★☆☆☆☆ (1)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="review">review :</label>
            <textarea
              id="review"
              name="review"
              rows="4"
              placeholder="Enter a comment for review"
              value={formdata.review}
              onChange={handlechange}
              required
            ></textarea>
          </div>

          <button type="submit" className="comment-btn">
            Add Comment
          </button>
        </form>
      </div>
    </div>
  );
}

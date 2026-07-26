import { useEffect, useState } from "react";
import api from "../../api/api";
import "./History.css";
import { useSelector } from "react-redux";

const History = () => {
  const userData = useSelector((state) => state.auth.userData);

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api(`/history/${userData._id}`);

      if (response.data.success) {
        setHistory(response.data.history);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2 className="loading">Loading...</h2>;
  }
  console.log(history);

  return (
    <div className="history-container">
      <h2 className="history-heading">Purchase History</h2>

      {history?.length === 0 ? (
        <p className="empty">No purchase history found.</p>
      ) : (
        <table className="history-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Image</th>
              <th>Course</th>
              <th>Instructor</th>
              <th>Category</th>
              <th>Language</th>
              <th>Price</th>
              <th>Purchased On</th>
            </tr>
          </thead>

          <tbody>
            {history?.map((item, index) => (
              <tr key={item._id}>
                <td>{index + 1}</td>

                <td>
                  <img
                    src={item.course_id.image}
                    alt={item.course_id.title}
                    className="course-image"
                  />
                </td>

                <td>{item.course_id.title}</td>

                <td>{item.course_id.created_by}</td>

                <td>{item.course_id.category}</td>

                <td>{item.course_id.language}</td>

                <td>₹{item.course_id.Dprice}</td>

                <td>{new Date(item.purchasedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default History;

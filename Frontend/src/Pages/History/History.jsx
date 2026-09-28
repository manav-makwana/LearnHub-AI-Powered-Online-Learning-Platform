import { useQuery } from "@tanstack/react-query";
import api from "../../api/api";
import "./History.css";
import { useSelector } from "react-redux";

const History = () => {
  const userData = useSelector((state) => state.auth.userData);

  const {
    data: history = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["history", userData?._id],

    queryFn: async () => {
      const res = await api.get(`/purchaseHistory/gethistory/${userData?._id}`);

      if (!res.data.success) {
        throw new Error("Failed to fetch history ");
      }
      return res.data.history;
    },

    enabled: !!userData?._id,

    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  if (isError) {
    return (
      <div className="loading">{error?.message || "Something went wrong"}</div>
    );
  }

  return (
    <div className="history-container">
      <h2 className="history-heading">Purchase History</h2>

      {history.length === 0 ? (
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
            {history.map((item, index) => (
              <tr key={item._id}>
                <td>{index + 1}</td>

                <td>
                  <img
                    src={
                      item.course_id.image
                        ? `https://d135a7isassvsr.cloudfront.net/${item.course_id.image}`
                        : null
                    }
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

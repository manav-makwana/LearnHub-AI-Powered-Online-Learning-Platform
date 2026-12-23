import { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./AllUser.css";
import api from "../../../api/api";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MdDelete, MdEdit } from "react-icons/md";
import { useSelector } from "react-redux";

export default function AllUser() {
  const [allUser, setAllUser] = useState([]);
  const [loading, setLoading] = useState(false);
  const userData = useSelector((state) => state.auth.userData);
  const [searchparams, setSearchParams] = useSearchParams();
  const search = searchparams.get("search");
  const navigate = useNavigate();

  const pageRef = useRef(1);
  const isFetchingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const lastRequestedScrollRef = useRef(0);

  const fetchalluser = async (pageNumber = 1) => {
    if (isFetchingRef.current || (!hasMoreRef.current && pageNumber > 1)) {
      return;
    }

    // Lock immediately
    isFetchingRef.current = true;
    pageRef.current = pageNumber;

    setLoading(true);

    try {
      const res = await api.get("/admin/alluser", {
        params: {
          search: search || undefined,
          page: pageNumber,
          limit: 15,
        },
      });

      const newUsers = res.data.alluser;

      setAllUser((prev) =>
        pageNumber === 1 ? newUsers : [...prev, ...newUsers],
      );

      hasMoreRef.current = pageNumber * 15 < res.data.total;

      lastRequestedScrollRef.current = window.scrollY;
    } catch (error) {
      console.log(error);

      // Allow retry if request fails
      pageRef.current = pageNumber - 1;
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    pageRef.current = 0;
    hasMoreRef.current = true;
    lastRequestedScrollRef.current = 0;

    setAllUser([]);

    fetchalluser(1);
  }, [search]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;

      const documentHeight = document.documentElement.scrollHeight;

      const reachedBottom = scrollPosition >= documentHeight - 200;

      const scrolledFurther =
        window.scrollY > lastRequestedScrollRef.current + 50;

      if (
        reachedBottom &&
        scrolledFurther &&
        !isFetchingRef.current &&
        hasMoreRef.current
      ) {
        fetchalluser(pageRef.current + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [search]);

  const deleteuser = async (userid) => {
    const deleteconfirm = confirm("Are you sure to delete user");
    if (!deleteconfirm || !userid) {
      return;
    }
    setLoading(true);
    try {
      const res = await api.delete(`/admin/deleteuser/${userid}`);
      if (res.data.success) {
        alert("User Delete Successfully");
        fetchalluser();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const edituser = async (userid) => {
    const editconfirm = confirm("Are you sure to edit user");
    if (!userid) return;
    if (editconfirm) {
      navigate(`/admin/edituserform/${userid}`);
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <h1>Loading Users...</h1>
      </div>
    );
  }

  return (
    <div className="alluser-container">
      <div className="alluser-header">
        <h1>All Users Information</h1>
      </div>

      <div className="user-grid">
        {allUser?.map((user) => (
          <div className="user-card" key={user._id}>
            <div className="user-top">
              <img
                src={
                  user.profileImage
                    ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${user.profileImage}`
                    : user.gender === "male"
                      ? "https://img.freepik.com/premium-vector/male-face-avatar-icon-set-flat-design-social-media-profiles_1281173-3806.jpg?w=360"
                      : user.gender === "female"
                        ? "https://t4.ftcdn.net/jpg/11/66/06/77/360_F_1166067709_2SooAuPWXp20XkGev7oOT7nuK1VThCsN.jpg"
                        : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyKpQUy8JP90MAZxFjU0P9bPqkUWL35fd8Ag&s"
                }
                alt="user_image"
              />
            </div>

            <div className="user-body">
              <div className="user-name">
                <h2>{user.username}</h2>
                <p>{user.email}</p>
              </div>

              <div className="user-info">
                <div className="info-item">
                  <span>User ID:</span> {user._id}
                </div>

                <div className="info-item">
                  <span>Full Name:</span>{" "}
                  {`${user.fullname?.firstname || ""} ${user.fullname?.middlename || ""} ${user.fullname?.lastname || ""}`}
                </div>

                <div className="info-item">
                  <span>Phone:</span> {user.number || "N/A"}
                </div>

                <div className="info-item">
                  <span>Role:</span> {user.role || "N/A"}
                </div>

                <div className="info-item">
                  <span>Created Courses:</span> {user.courses?.length || 0}
                </div>

                <div className="info-item">
                  <span>Owned Courses:</span> {user.ownCourses?.length || 0}
                </div>

                <div className="info-item">
                  <span>Gender:</span> {user.gender || "N/A"}
                </div>

                <div className="info-item">
                  <span>Address:</span> {user.address || "N/A"}
                </div>

                <div className="info-item">
                  <span>Birth Date:</span>{" "}
                  {user.birthDate
                    ? new Date(user.birthDate).toLocaleDateString()
                    : "N/A"}
                </div>

                <div className="info-item">
                  <span>Bio:</span> {user.bio || "No bio"}
                </div>
              </div>
            </div>
            <div className="user-actions">
              {user?._id !== userData?._id && (
                <>
                  <button
                    className="edit-btn"
                    onClick={() => edituser(user._id)}
                  >
                    <MdEdit />
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteuser(user._id)}
                  >
                    <MdDelete />
                    Delete
                  </button>{" "}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      {loading && pageRef.current > 1 && (
        <div className="loading-more">Loading more users...</div>
      )}
    </div>
  );
}

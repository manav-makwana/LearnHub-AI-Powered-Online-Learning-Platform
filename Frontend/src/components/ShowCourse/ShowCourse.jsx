import "./ShowCourse.css";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useEffect, useState } from "react";
import { calculaterating } from "../../../public/function";
import { useSelector } from "react-redux";
import PasswordVerifyBox from "../PasswordVerify/PasswordVerifyBox";
import { useDispatch } from "react-redux";
import { setUserData } from "../../context/authSlice";
import { loadRazorpay } from "../../utils/loadRazorpay";
import axios from "axios";

export default function CourseShow({ course }) {
  const [avgrating, setAvgrating] = useState(0);
  const [raters, setRater] = useState(0);
  const [purchased, setPurchased] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openVerify, setOpenVerify] = useState(false);
  const [InWishlist, setInWishlist] = useState(false);
  const [InCart, setInCart] = useState(false);
  const [Sections, setSections] = useState(0);
  const [Lectures, setLectures] = useState(0);

  const userData = useSelector((state) => state.auth.userData);

  const userid = userData?._id || "";
  const course_id = course._id;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // useEffect foe calculating avg rating and total raters
  useEffect(() => {
    if (course?.reviews) {
      const { avgrating, raters } = calculaterating(course.reviews);
      setAvgrating(avgrating);
      setRater(raters);
    }

    setLectures(
      course?.courseVideos?.reduce(
        (acc, section) => acc + (section?.videos?.length || 0),
        0,
      ) || 0,
    );
    setSections(course?.courseVideos?.length || 0);
  }, [course]);

  // status for wishlist
  useEffect(() => {
    const fetchWihslistStatus = async () => {
      try {
        const res = await api.get(`/wishlist/status/${course_id}`);

        console.log(res.data);

        if (res.data.success) {
          setInWishlist(res.data.inwishlist);
        }
      } catch (error) {
        console.log(error);
      }
    };

    if (course_id) {
      fetchWihslistStatus();
    }
  }, [course_id]);

  // status for cart
  useEffect(() => {
    const fetchCartStatus = async () => {
      try {
        const res = await api.get(`/cart/status/${course_id}`);
        console.log(res.data);

        if (res.data.success) {
          setInCart(res.data.inCart);
        }
      } catch (error) {
        console.log(error);
      }
    };

    if (course_id) {
      fetchCartStatus();
    }
  }, [course_id]);

  // already purchase or not
  const alreadypurchase = async () => {
    setLoading(true);
    try {
      const res = await api.post("/payment/course-purchase-status", {
        course_id,
      });
      setPurchased(res.data?.purchase);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  // useEffect for already puchase
  useEffect(() => {
    if (!userid || !course_id) return;
    alreadypurchase();
  }, [userid, course_id]);

  // handle delete
  const handledelete = () => {
    setOpenVerify(true);
  };

  const deleteCourse = async () => {
    setLoading(true);
    try {
      const res = await api.delete(
        `/instructor/deletecourse/${course._id}/${userid}`,
      );

      alert(res.data.message);
      navigate("/instructor/dashboard");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminDelete = async () => {
    const deleteconfirm = confirm("Are you sure to delete course");
    if (!deleteconfirm) {
      return;
    }
    setLoading(true);
    try {
      const res = await api.delete(
        `/instructor/deletecourse/${course._id}/${userid}`,
      );

      alert(res.data.message);
      navigate("/instructor/dashboard");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // handle edit
  const handleedit = () => {
    navigate(`/instructor/editcourse/${course._id}`);
  };

  //  handle buy
  const handlePayment = async (courseIds, purchaseType) => {
    try {
      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error("Razorpay SDK failed to load");
      }

      const { data } = await axios.post(
        "http://localhost:8080/api/payment/create-order",
        {
          courseIds,
          purchaseType,
        },
        { withCredentials: true },
      );

      const order = data.order;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "LearnHub",
        description: "Course Purchase",
        order_id: order.id,

        handler: async (response) => {
          const result = await axios.post(
            "http://localhost:8080/api/payment/verify-payment",
            response,
            { withCredentials: true },
          );

          if (result.data.success) {
            alert(result.data.message);
          }
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        alert(response.error.description);
      });

      razorpay.open();
    } catch (error) {
      console.error(error.message);
      alert("Payment failed");
    }
  };

  // handle course
  const watchcourse = () => {
    navigate(`/watchcourse/${course._id}`);
  };

  // handle backbutton
  const backbtn = () => {
    navigate("/explore");
  };

  // handle add to wishlist
  const handleaddwishlist = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/wishlist/add/${course_id}/${userid}`);
      if (res.data.success) {
        alert(res.data.message);
        setInWishlist(true);
        dispatch(
          setUserData({
            ...userData,
            wishlist: [...userData.wishlist, course_id],
          }),
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // handle remove from wishlist
  const handleremovewishlist = async () => {
    setLoading(true);
    try {
      const res = await api.delete(`/wishlist/remove/${course_id}/${userid}`);
      console.log(res.data);

      if (res.data.success) {
        alert(res.data.message);
        setInWishlist(false);
        dispatch(
          setUserData({
            ...userData,
            wishlist: userData.wishlist.filter(
              (id) => id.toString() !== course_id.toString(),
            ),
          }),
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // add to cart handler
  const handleaddtocart = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/cart/add/${course_id}`);

      console.log(res.data);

      if (res.data.success) {
        console.log("in");

        alert(res.data.message);
        setInCart(true);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // remove from cart handler
  const handleremovetocart = async () => {
    setLoading(true);
    try {
      const res = await api.delete(`/cart/remove/${course_id}`);
      if (res.data.success) {
        alert(res.data.message);
        setInCart(false);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Top Section */}
      <div className="showcourse-hero">
        <div className="showcourse-left">
          <div className="showcourse-category">
            <span>{course.category}&nbsp;&nbsp;&gt; </span>
            <span> {course.subCategory}&nbsp;&nbsp;&gt;</span>
            <span> {course.mainContent}</span>
          </div>
          <h1 className="showcourse-title">{course.title}</h1>

          <p className="showcourse-desc">{course.description}</p>

          <div className="creator">
            Created by : <span>{course.created_by}</span>
          </div>

          <div className="showcourse-rating">
            <span>Rate : {avgrating ? avgrating : 0} ⭐</span>
            <span>({raters} raters) </span>
          </div>

          <div className="showcourse-meta">
            <span>Sections : {Sections}</span>
            <span>Lectures : {Lectures}</span>
          </div>

          <div className="showcourse-meta">
            <span>Language: {course.language}</span>
          </div>

          <div className="course-date">
            <span>Created on :</span>
            <p>
              {course.createdAt
                ? new Date(course.createdAt).toLocaleString("en-GB")
                : "Not available"}
            </p>
          </div>

          <div className="course-date">
            <span>Updated on :</span>
            <p>
              {course.updatedAt
                ? new Date(course.updatedAt).toLocaleString("en-GB")
                : "Not available"}
            </p>
          </div>

          <div className="showbtn-group">
            {userData?._id &&
              ((userData._id === course.owner &&
                userData.role === "Instructor") ||
                userData.role === "Admin") && (
                <>
                  <button className="showedit-btn" onClick={handleedit}>
                    Edit
                  </button>

                  <button
                    className="showdelete-btn"
                    onClick={
                      userData.role !== "Admin"
                        ? handledelete
                        : handleAdminDelete
                    }
                  >
                    {loading ? "Deleting..." : "Delete"}
                  </button>
                </>
              )}
            <button className="showback-btn" onClick={backbtn}>
              Back
            </button>
          </div>
        </div>

        {/* Right Card */}
        <div className="showcourse-right">
          <div className="showcourse-card">
            <video
              src={
                course.previewVideo
                  ? `https://d135a7isassvsr.cloudfront.net/${course.previewVideo}`
                  : null
              }
              className="showcourse-preview"
              controls
              preload="metadata"
            />

            <div className="price-box">
              <span className="discount">₹{course.Dprice}</span>
              <span className="original">₹{course.Oprice}</span>
            </div>

            {purchased || userData.role === "Admin" ? (
              <button className="buy-btn" onClick={watchcourse}>
                Watch now
              </button>
            ) : (
              <button
                className="buy-btn"
                onClick={() => handlePayment([course._id], "buy_now")}
              >
                Buy now
              </button>
            )}

            {InWishlist ? (
              <button
                className="wishlist-btn remove"
                onClick={
                  userid ? handleremovewishlist : () => navigate("/login")
                }
                disabled={loading}
              >
                {loading ? "Processing..." : "Remove From Wishlist"}
              </button>
            ) : (
              <button
                className="wishlist-btn"
                onClick={userid ? handleaddwishlist : () => navigate("/login")}
                disabled={loading}
              >
                {loading ? "Processing..." : "Add to Wishlist"}
              </button>
            )}

            {!purchased && userData.role !== "Admin" && (
              <>
                {InCart ? (
                  <button
                    className="wishlist-btn remove"
                    onClick={
                      userid ? handleremovetocart : () => navigate("/login")
                    }
                    disabled={loading}
                  >
                    {loading ? "Processing..." : "Remove From Cart"}
                  </button>
                ) : (
                  <button
                    className="wishlist-btn"
                    onClick={
                      userid ? handleaddtocart : () => navigate("/login")
                    }
                    disabled={loading}
                  >
                    {loading ? "Processing..." : "Add to Cart"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <PasswordVerifyBox
        open={openVerify}
        onClose={() => setOpenVerify(false)}
        onSuccess={deleteCourse}
      />
    </>
  );
}

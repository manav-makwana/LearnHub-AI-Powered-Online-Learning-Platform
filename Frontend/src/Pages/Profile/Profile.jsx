import { useEffect, useState } from "react";
import api from "../../api/api";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const userData = useSelector((state) => state.auth.userData);
  const [profile, setProfile] = useState({});
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const userid = userData?._id;

  // fetch profile data
  const fetchprofile = async () => {
    try {
      const res = await api.get(`/userinfo/profile/${userid}`);
      setProfile(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchprofile();
  }, []);

  // handle update profile
  const updateprofile = () => {
    navigate(`/updateprofile/${userid}/`);
  };

  // handle backclick button
  const backclick = () => {
    navigate("/explore");
  };

  // handle remove profile image
  const removeimage = async () => {
    setLoading(true);
    try {
      const res = await api.post(
        `/userinfo/deleteprofileimg`,
        {},
        {
          params: {
            userid,
            imageUrl: profile.profileImage,
          },
        },
      );
      console.log(res.data);

      if (res.data.success) {
        alert("remove image successfully");

        setProfile((prev) => ({
          ...prev,
          profileImage: "",
        }));
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  return (
    <div className="maincontanier">
      <div className="profileheader">
        <h1> Profile </h1>
        <div className="buttons">
          <button onClick={updateprofile}>Update</button>
          <button onClick={backclick}>Back</button>
        </div>
      </div>

      <div className="profilecontanier">
        <div className="profileimage">
          <img
            src={
              profile.profileImage
                ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${profile.profileImage}`
                : profile.gender === "male"
                  ? "https://img.freepik.com/premium-vector/male-face-avatar-icon-set-flat-design-social-media-profiles_1281173-3806.jpg?w=360"
                  : profile.gender === "female"
                    ? "https://t4.ftcdn.net/jpg/11/66/06/77/360_F_1166067709_2SooAuPWXp20XkGev7oOT7nuK1VThCsN.jpg"
                    : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyKpQUy8JP90MAZxFjU0P9bPqkUWL35fd8Ag&s"
            }
            alt="Profile"
          />
          {profile.profileImage && (
            <button onClick={removeimage} disabled={loading}>
              {loading ? "removing...." : "remove image"}
            </button>
          )}
        </div>

        <div className="profilename">
          <h1>Name :</h1>
          <div>
            First Name :{" "}
            {profile.fullname?.firstname ? profile.fullname.firstname : ""}
          </div>
          <div>
            middle Name :{" "}
            {profile.fullname?.middlename ? profile.fullname.middlename : ""}
          </div>
          <div>
            last Name :{" "}
            {profile.fullname?.lastname ? profile.fullname.lastname : ""}
          </div>
        </div>

        <div className="profilemail">Gmail : {profile.email}</div>

        <div className="profilenum">
          Number : {profile.number ? profile.number : null}
        </div>

        <div className="profilegender">
          Gender : {profile.gender ? profile.gender : ""}{" "}
        </div>

        <div className="profilebirthdate">
          Birth Date :{" "}
          {profile.birthDate
            ? new Date(profile.birthDate).toLocaleDateString("en-GB")
            : "Not available"}
        </div>

        <div className="profilebio">Bio : {profile.bio ? profile.bio : ""}</div>

        <div className="profileaddress">
          location : {profile.address ? profile.address : ""}
        </div>

        <div className="profileowncourses">
          Enrolled Courses: {profile.ownCourses?.length || 0}
        </div>

        <div className="profilecourses">
          Created Courses: {profile.courses?.length || 0}
        </div>

        <div className="profilejoined">
          Joined :
          {profile.createdAt
            ? new Date(profile.createdAt).toLocaleDateString("en-GB")
            : "Not available"}
        </div>

        <div className="profileupdated">
          Updated :
          {profile.updatedAt
            ? new Date(profile.updatedAt).toLocaleString("en-GB")
            : "Not available"}
        </div>
      </div>
    </div>
  );
}

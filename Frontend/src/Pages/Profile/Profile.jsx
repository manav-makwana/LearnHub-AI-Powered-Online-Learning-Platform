import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import api from "../../api/api";
import "./Profile.css";

export default function Profile() {
  const userData = useSelector((state) => state.auth.userData);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const userid = userData?._id;

  // GET PROFILE
  const {
    data: profile,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["profile", userid],

    queryFn: async () => {
      const res = await api.get(`/userinfo/profile/${userid}`);

      return res.data;
    },

    enabled: !!userid,

    staleTime: 5 * 60 * 1000,
  });

  // REMOVE PROFILE IMAGE
  const removeImageMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(
        "/userinfo/deleteprofileimg",
        {},
        {
          params: {
            userid,
            imageUrl: profile?.profileImage,
          },
        },
      );

      return res.data;
    },

    onSuccess: (data) => {
      console.log(data);

      if (data.success) {
        alert("Remove image successfully");

        // Make profile cache stale
        queryClient.invalidateQueries({
          queryKey: ["profile", userid],
        });
      }
    },

    onError: (error) => {
      console.log(error);

      alert(error.response?.data?.message || "Failed to remove image");
    },
  });

  // UPDATE PROFILE
  const updateProfile = () => {
    navigate(`/updateprofile/${userid}`);
  };

  // BACK
  const backClick = () => {
    navigate("/explore");
  };

  // REMOVE IMAGE
  const removeImage = () => {
    if (!profile?.profileImage) return;

    removeImageMutation.mutate();
  };

  // LOADING
  if (isLoading) {
    return (
      <div className="maincontanier">
        <h2>Loading Profile...</h2>
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="maincontanier">
        <h2>Failed to load profile.</h2>

        <button
          onClick={() =>
            queryClient.invalidateQueries({
              queryKey: ["profile", userid],
            })
          }
        >
          Retry
        </button>
      </div>
    );
  }

  // UI
  return (
    <div className="maincontanier">
      {/* Header */}
      <div className="profileheader">
        <h1>Profile</h1>

        <div className="buttons">
          <button onClick={updateProfile}>Update</button>

          <button onClick={backClick}>Back</button>
        </div>
      </div>

      {/* Profile */}
      <div className="profilecontanier">
        {/* Profile Image */}
        <div className="profileimage">
          <img
            src={
              profile?.profileImage
                ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${profile.profileImage}`
                : profile?.gender === "male"
                  ? "https://img.freepik.com/premium-vector/male-face-avatar-icon-set-flat-design-social-media-profiles_1281173-3806.jpg?w=360"
                  : profile?.gender === "female"
                    ? "https://t4.ftcdn.net/jpg/11/66/06/77/360_F_1166067709_2SooAuPWXp20XkGev7oOT7nuK1VThCsN.jpg"
                    : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyKpQUy8JP90MAZxFjU0P9bPqkUWL35fd8Ag&s"
            }
            alt="Profile"
          />

          {profile?.profileImage && (
            <button
              onClick={removeImage}
              disabled={removeImageMutation.isPending}
            >
              {removeImageMutation.isPending ? "Removing..." : "Remove Image"}
            </button>
          )}
        </div>

        {/* Name */}
        <div className="profilename">
          <h1>Name :</h1>

          <div>First Name : {profile?.fullname?.firstname || ""}</div>

          <div>Middle Name : {profile?.fullname?.middlename || ""}</div>

          <div>Last Name : {profile?.fullname?.lastname || ""}</div>
        </div>

        {/* Email */}
        <div className="profilemail">Gmail : {profile?.email || ""}</div>

        {/* Number */}
        <div className="profilenum">Number : {profile?.number || ""}</div>

        {/* Gender */}
        <div className="profilegender">Gender : {profile?.gender || ""}</div>

        {/* Birth Date */}
        <div className="profilebirthdate">
          Birth Date :{" "}
          {profile?.birthDate
            ? new Date(profile.birthDate).toLocaleDateString("en-GB")
            : "Not available"}
        </div>

        {/* Bio */}
        <div className="profilebio">Bio : {profile?.bio || ""}</div>

        {/* Address */}
        <div className="profileaddress">
          Location : {profile?.address || ""}
        </div>

        {/* Enrolled Courses */}
        <div className="profileowncourses">
          Enrolled Courses: {profile?.ownCourses?.length || 0}
        </div>

        {/* Created Courses */}
        <div className="profilecourses">
          Created Courses: {profile?.courses?.length || 0}
        </div>

        {/* Joined */}
        <div className="profilejoined">
          Joined :{" "}
          {profile?.createdAt
            ? new Date(profile.createdAt).toLocaleDateString("en-GB")
            : "Not available"}
        </div>

        {/* Updated */}
        <div className="profileupdated">
          Updated :{" "}
          {profile?.updatedAt
            ? new Date(profile.updatedAt).toLocaleString("en-GB")
            : "Not available"}
        </div>
      </div>
    </div>
  );
}

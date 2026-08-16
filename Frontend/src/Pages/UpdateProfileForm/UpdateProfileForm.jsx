import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import api from "../../api/api";
import "./UpdateProfileForm.css";
import { profileSchema } from "../../../../shared/validation/profileSchema";
import { uploadToS3 } from "../../utils/uploadToS3";

export default function UpdateProfileForm() {
  const { id: userid } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Form state
  const [profile, setProfile] = useState({
    firstname: "",
    lastname: "",
    middlename: "",
    bio: "",
    profileImage: null,
    number: "",
    gender: "",
    birthDate: "",
    address: "",
  });

  const [oldimage, setOldimage] = useState("");
  const [errors, setErrors] = useState({});

  // 1. GET PROFILE - React Query
  const {
    data: profileData,
    isLoading: isProfileLoading,
    isError: isProfileError,
  } = useQuery({
    queryKey: ["profile", userid],

    queryFn: async () => {
      const res = await api.get(`/userinfo/profile/${userid}`);

      return res.data;
    },
    enabled: !!userid,
    staleTime: 5 * 60 * 1000,
  });

  // 2. Put API data into form state
  useEffect(() => {
    if (!profileData) return;

    setProfile({
      firstname: profileData.fullname?.firstname || "",
      lastname: profileData.fullname?.lastname || "",
      middlename: profileData.fullname?.middlename || "",
      bio: profileData.bio || "",
      number: profileData.number || "",
      gender: profileData.gender || "",
      birthDate: profileData.birthDate
        ? profileData.birthDate.split("T")[0]
        : "",
      address: profileData.address || "",
      profileImage: null,
    });

    setOldimage(profileData.profileImage || "");
  }, [profileData]);

  // 3. UPDATE PROFILE - React Query Mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.put(`/userinfo/profile/update/${userid}`, payload);

      return res.data;
    },

    onSuccess: (data) => {
      // Make cached profile stale
      queryClient.invalidateQueries({
        queryKey: ["profile", userid],
      });

      if (data.success) {
        alert("Profile updated successfully");
      }

      navigate("/profile");
    },

    onError: (error) => {
      console.log(error);

      alert("Update failed");
    },
  });

  // 4. Handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // 5. Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = profileSchema.safeParse({
      ...profile,
      number: String(profile.number),
    });

    if (!validation.success) {
      const fieldErrors = {};

      validation.error.issues.forEach((err) => {
        fieldErrors[err.path[0]] = err.message;
      });

      setErrors(fieldErrors);

      return;
    }

    setErrors({});

    try {

      let imagekey = oldimage;
      if (profile.profileImage) {
        imagekey = await uploadToS3(
          profile.profileImage,
          `profileImage/${userid}`,
        );
      }

      const payload = {
        ...profile,
        number: String(profile.number),
        profileImage: imagekey,
      };

      console.log("Payload:", payload);

      updateProfileMutation.mutate(payload);

    } catch (error) {
      console.log(error);

      alert("Image upload failed");
    }
  };

  // 6. Back button
  const handleback = () => {
    navigate("/profile");
  };

  // Loading profile
  if (isProfileLoading) {
    return <div>Loading Profile...</div>;
  }

  // Profile error
  if (isProfileError) {
    return <div>Failed to load profile.</div>;
  }

  // Combined loading state
  const loading = updateProfileMutation.isPending;

  // UI
  return (
    <div className="update-profile-container">
      <h1>Update Profile</h1>

      <form onSubmit={handleSubmit} className="update-profile-form">
        <fieldset disabled={loading}>
          {/* First Name */}
          <label htmlFor="firstname">First Name :</label>

          <div className="input-group">
            <input
              type="text"
              name="firstname"
              id="firstname"
              placeholder="First Name"
              value={profile.firstname}
              onChange={handleChange}
            />

            {errors.firstname && <p className="error">{errors.firstname}</p>}
          </div>

          {/* Last Name */}
          <label htmlFor="lastname">Last Name :</label>

          <div className="input-group">
            <input
              type="text"
              name="lastname"
              id="lastname"
              placeholder="Last Name"
              value={profile.lastname}
              onChange={handleChange}
            />

            {errors.lastname && <p className="error">{errors.lastname}</p>}
          </div>

          {/* Middle Name */}
          <label htmlFor="middlename">Middle Name :</label>

          <div className="input-group">
            <input
              type="text"
              name="middlename"
              id="middlename"
              placeholder="Middle Name"
              value={profile.middlename}
              onChange={handleChange}
            />

            {errors.middlename && <p className="error">{errors.middlename}</p>}
          </div>

          {/* Phone Number */}
          <label htmlFor="number">Phone Number</label>

          <div className="input-group">
            <input
              type="number"
              name="number"
              id="number"
              placeholder="Phone Number"
              value={profile.number}
              onChange={handleChange}
            />

            {errors.number && <p className="error">{errors.number}</p>}
          </div>

          {/* Gender */}
          <label htmlFor="gender">Gender :</label>

          <div className="input-group">
            <select
              name="gender"
              id="gender"
              value={profile.gender}
              onChange={handleChange}
            >
              <option value="">select gender</option>

              <option value="male">Male</option>

              <option value="female">Female</option>

              <option value="other">Other</option>
            </select>

            {errors.gender && <p className="error">{errors.gender}</p>}
          </div>

          {/* Birth Date */}
          <label htmlFor="birthDate">Birth Date :</label>

          <div className="input-group">
            <input
              type="date"
              name="birthDate"
              id="birthDate"
              value={profile.birthDate}
              onChange={handleChange}
            />

            {errors.birthDate && <p className="error">{errors.birthDate}</p>}
          </div>

          {/* Current Profile Image */}
          <div className="image-preview-box">
            <h3>Current Profile Photo :</h3>

            {oldimage && (
              <img
                src={`${import.meta.env.VITE_CLOUDFRONT_URL}/${oldimage}`}
                alt="old user image"
              />
            )}
          </div>

          {/* New Profile Image */}
          <label htmlFor="profileImage">Image :</label>

          <input
            type="file"
            name="profileImage"
            id="profileImage"
            onChange={handleChange}
            accept=".png,.jpg,.jpeg"
          />

          {errors.profileImage && (
            <p className="error">{errors.profileImage}</p>
          )}

          {/* Bio */}
          <label htmlFor="bio">Bio :</label>

          <div className="input-group">
            <textarea
              name="bio"
              id="bio"
              placeholder="Write your bio"
              value={profile.bio}
              onChange={handleChange}
            />

            {errors.bio && <p className="error">{errors.bio}</p>}
          </div>

          {/* Address */}
          <label htmlFor="address">Address :</label>

          <div className="input-group">
            <textarea
              name="address"
              id="address"
              placeholder="Write your address"
              value={profile.address}
              onChange={handleChange}
            />

            {errors.address && <p className="error">{errors.address}</p>}
          </div>
        </fieldset>

        {/* Back */}
        <button type="button" disabled={loading} onClick={handleback}>
          Back
        </button>

        {/* Submit */}
        <button type="submit" disabled={loading}>
          {loading ? "Profile Updating...." : "Update Profile"}
        </button>
      </form>
    </div>
  );
}

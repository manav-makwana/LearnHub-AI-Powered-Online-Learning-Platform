import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "./UpdateProfileForm.css";
import { profileSchema } from "../../../../shared/validation/profileSchema";

export default function UpdateProfileForm() {
  const { id: userid } = useParams();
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
  const [loading, setLoading] = useState(false);
  const [oldimage, setOldimage] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // frtch profile data
  const fetchprofile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/userinfo/profile/${userid}`);
      setProfile({
        firstname: res.data.fullname?.firstname || "",
        lastname: res.data.fullname?.lastname || "",
        middlename: res.data.fullname?.middlename || "",
        bio: res.data.bio || "",
        number: res.data.number || "",
        gender: res.data.gender || "",
        birthDate: res.data.birthDate ? res.data.birthDate.split("T")[0] : "",
        address: res.data.address ? res.data.address : "",
        profileImage: null,
      });
      setOldimage(res.data.profileImage);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchprofile();
  }, [userid]);

  // Handle input change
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

  // Update profile
  const handleSubmit = async (e) => {
    setErrors({});
    setLoading(true);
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
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();

      formData.append("firstname", profile.firstname);
      formData.append("lastname", profile.lastname);
      formData.append("middlename", profile.middlename);
      formData.append("bio", profile.bio);
      formData.append("number", profile.number);
      formData.append("gender", profile.gender);
      formData.append("birthDate", profile.birthDate);
      formData.append("address", profile.address);

      if (profile.profileImage) {
        formData.append("profileImage", profile.profileImage);
      }

      const res = await api.put(`/userinfo/profile/update/${userid}`, formData);
      if (res.data.success) {
        alert("Profile updated successfully");
      }
      setLoading(false);
      navigate(`/profile`);
    } catch (error) {
      console.log(error);
      setLoading(false);
      alert("Update failed");
    }
  };

  // handle back button
  const handleback = () => {
    navigate("/profile");
  };

  return (
    <div className="update-profile-container">
      <h1>Update Profile</h1>

      <form onSubmit={handleSubmit} className="update-profile-form">
        <fieldset disabled={loading}>
          <label htmlFor="firstname">First Name : </label>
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

          <label htmlFor="lastname">Last Name : </label>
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

          <label htmlFor="middlename">Middle Name : </label>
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
          <label htmlFor="gender">Gender : </label>
          <div className="input-group">
            <select
              name="gender"
              id="gender"
              value={profile.gender}
              onChange={handleChange}
            >
              <option value="">select gender</option>
              <option value="male">Male</option>
              <option value="female">Femlae</option>
              <option value="other">Other</option>
            </select>
            {errors.gender && <p className="error">{errors.gender}</p>}
          </div>
          <label htmlFor="birthDate">Birth Date : </label>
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

          <div className="image-preview-box">
            <h3>Current Profile Photo : </h3>
            {oldimage && <img src={oldimage} alt="old user image" />}
          </div>

          <label htmlFor="profileImage">Image : </label>
          <input
            type="file"
            name="profileImage"
            id="profileImage"
            onChange={handleChange}
            accept=".png,.jpg,.jpeg"
          />

          <label htmlFor="bio">bio : </label>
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
          <label htmlFor="address">Address : </label>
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
        <button type="button" disabled={loading} onClick={handleback}>
          Back
        </button>
        <button type="submit" disabled={loading}>
          {loading ? "Profile Updating...." : "Update Profile"}
        </button>
      </form>
    </div>
  );
}

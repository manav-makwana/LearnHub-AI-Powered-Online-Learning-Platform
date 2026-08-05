import "./EditUserForm.css";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import api from "../../../api/api";
import { uploadToS3 } from "../../../utils/uploadToS3";

export default function EditUserForm() {
  const [user, setUser] = useState({
    username: "",
    email: "",
    profileImage: "",
    fullname: {
      firstname: "",
      middlename: "",
      lastname: "",
    },
    number: "",
    gender: "",
    birthDate: "",
    address: "",
    bio: "",
    role: "",
  });
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const { id } = useParams();

  const fetchUser = async () => {
    setLoading(true);

    try {
      const res = await api.get(`/instructor/user/${id}`);
      console.log(res.data);
      
      setUser({
        ...res.data,
        fullname: {
          firstname: res.data.fullname?.firstname || "",
          middlename: res.data.fullname?.middlename || "",
          lastname: res.data.fullname?.lastname || "",
        },
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFullnameChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      fullname: {
        ...prev.fullname,
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      let profileImage = user.profileImage;

      // Upload new image to S3
      if (file) {
        profileImage = await uploadToS3(file, `profileImage/${user._id}`);
      }

      const payload = {
        username: user.username,
        email: user.email,
        fullname: {
          firstname: user.fullname.firstname,
          middlename: user.fullname.middlename,
          lastname: user.fullname.lastname,
        },
        number: user.number,
        gender: user.gender,
        birthDate: user.birthDate,
        address: user.address,
        bio: user.bio,
        role: user.role,
        profileImage,
      };

      const res = await api.put(`/admin/edituser/${id}`, payload);

      if (res.data.success) {
        alert(res.data.message);
        navigate("/admin/alluser");
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return <div className="edit-user-loading">Loading...</div>;
  }

  return (
    <div className="edit-user-container">
      <div className="edit-user-card">
        <h1>Edit User</h1>

        <form onSubmit={handleSubmit} className="edit-user-form">
          <div className="profile-section">
            <div className="profile-preview">
              <img
                src={
                  file
                    ? URL.createObjectURL(file)
                    : `${import.meta.env.VITE_CLOUDDRONT_URL}/${user.profileImage}` ||
                      "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt="profile"
              />
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const selected = e.target.files[0];
                if (!selected) return;
                setFile(selected);
              }}
            />
          </div>

          <div className="form-grid">
            <div className="input-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                value={user.username}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={user.email}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstname"
                value={user.fullname.firstname}
                onChange={handleFullnameChange}
              />
            </div>

            <div className="input-group">
              <label>Middle Name</label>
              <input
                type="text"
                name="middlename"
                value={user.fullname.middlename}
                onChange={handleFullnameChange}
              />
            </div>

            <div className="input-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lastname"
                value={user.fullname.lastname}
                onChange={handleFullnameChange}
              />
            </div>

            <div className="input-group">
              <label>Phone Number</label>
              <input
                type="number"
                name="number"
                value={user.number}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <label>Gender</label>
              <select name="gender" value={user.gender} onChange={handleChange}>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="input-group">
              <label>Birth Date</label>
              <input
                type="date"
                name="birthDate"
                value={user.birthDate || ""}
                onChange={handleChange}
              />
            </div>

            <div className="input-group full-width">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={user.address}
                onChange={handleChange}
              />
            </div>

            <div className="input-group full-width">
              <label>Bio</label>
              <textarea
                name="bio"
                rows="4"
                value={user.bio}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="input-group">
              <label>Role</label>
              <select name="role" value={user.role} onChange={handleChange}>
                <option value="">Select Role</option>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "updating..." : "Update User"}
          </button>
        </form>
      </div>
    </div>
  );
}

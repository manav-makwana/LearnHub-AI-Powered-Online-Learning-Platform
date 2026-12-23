import "./EditUserForm.css";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../../api/api";
import { uploadToS3 } from "../../../utils/uploadToS3";
import { QueryClient } from "@tanstack/react-query";

export default function EditUserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = new QueryClient();

  const [file, setFile] = useState(null);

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

  // GET USER

  const {
    data: userData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["user", id],

    queryFn: async () => {
      const res = await api.get(`/instructor/user/${id}`);

      return res.data;
    },

    enabled: !!id,

    staleTime: 5 * 60 * 1000,

    // Put API data into form state
    select: (data) => ({
      ...data,
      fullname: {
        firstname: data.fullname?.firstname || "",
        middlename: data.fullname?.middlename || "",
        lastname: data.fullname?.lastname || "",
      },
    }),
  });

  // UPDATE USER

  const updateUserMutation = useMutation({
    mutationFn: async () => {
      let profileImage = userData?.profileImage;

      // Upload new image
      if (file) {
        profileImage = await uploadToS3(file, `profileImage/${id}`);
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

      if (!res.data.success) {
        throw new Error(res.data.message || "Failed to update user");
      }

      return res.data;
    },

    onSuccess: (data) => {
      // Update/invalidate cached user
      queryClient.invalidateQueries({
        queryKey: ["user", id],
      });

      alert(data.message);

      navigate("/admin/alluser");
    },

    onError: (error) => {
      alert(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong",
      );
    },
  });

  // INPUT HANDLERS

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

  // SUBMIT

  const handleSubmit = (e) => {
    e.preventDefault();

    updateUserMutation.mutate();
  };

  // LOADING / ERROR

  if (isLoading) {
    return <div className="edit-user-loading">Loading...</div>;
  }

  if (isError) {
    return (
      <div className="edit-user-loading">
        {error?.message || "Failed to load user"}
      </div>
    );
  }

  // Initialize form after query data exists
  if (user.username === "" && userData) {
    setUser(userData);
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
                    : user.profileImage
                      ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${user.profileImage}`
                      : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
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
              />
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

          <button
            type="submit"
            className="submit-btn"
            disabled={updateUserMutation.isPending}
          >
            {updateUserMutation.isPending ? "Updating..." : "Update User"}
          </button>
        </form>
      </div>
    </div>
  );
}

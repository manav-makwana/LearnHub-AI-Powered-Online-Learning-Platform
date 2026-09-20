import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  userData: null,
  isAuthenticated: false,
  status: "checking",
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setAuth: (state, action) => {
      state.userData = action.payload.userData;
      state.isAuthenticated = action.payload.isAuthenticated;
      state.status = action.payload.status;
    },

    setUserData: (state, action) => {
      state.userData = action.payload;
      state.isAuthenticated = true;
      state.status = "authenticated";
    },

    logout: (state) => {
      state.userData = null;
      state.isAuthenticated = false;
      state.status = "unauthenticated";
    },
  },
});

export const { setAuth, setUserData, logout } = authSlice.actions;

export default authSlice.reducer;

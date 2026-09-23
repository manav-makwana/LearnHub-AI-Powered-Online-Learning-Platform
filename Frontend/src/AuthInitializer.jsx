import { useEffect } from "react";
import { useDispatch } from "react-redux";
import api from "./api/api";
import { setAuth } from "./context/authSlice";

export default function AuthInitializer({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/isAuthenticated");
        console.log(response.data);
        
        dispatch(
          setAuth({
            userData: response.data.user,
            isAuthenticated: true,
            status: "authenticated",
          }),
        );
      } catch (error) {
        dispatch(
          setAuth({
            userData: null,
            isAuthenticated: false,
            status: "unauthenticated",
          }),
        );
      }
    };

    checkAuth();
  }, [dispatch]);

  return children;
}

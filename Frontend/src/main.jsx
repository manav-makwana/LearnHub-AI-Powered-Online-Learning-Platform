import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import { store } from "./context/store.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";

import {
  Home,
  Profile,
  Explore,
  CoursePage,
  Dashboard,
  Signup,
  Login,
  WatchCourse,
  UpdateProfileForm,
  Wishlist,
  EaringDashboard,
  QAPage,
  AllUser,
  EditUserForm,
  History,
  Cart,
  NotFound,
  Summary,
  Notes,
  Topcourse,
} from "./Pages/index.js";

import {
  InstructorLayout,
  AddCourseForm,
  EditCourseForm,
  AuthLayout,
  AdminLayout,
} from "./components/index.js";

import AuthInitializer from "./AuthInitializer.jsx";
import NetworkStatus from "./NetworkStatus.jsx";

const queryClient = new QueryClient();

function ProtectedRoute() {
  const { status, isAuthenticated } = useSelector((state) => state.auth);

  const location = useLocation();

  if (status === "checking") {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  return <Outlet />;
}

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <NetworkStatus>
          <AuthInitializer>
            <Routes>
              <Route path="/" element={<App />}>
                {/* Public */}
                <Route index element={<Home />} />

                <Route path="auth" element={<AuthLayout />}>
                  <Route path="signup" element={<Signup />} />
                  <Route path="login" element={<Login />} />
                </Route>

                {/* Protected */}
                <Route element={<ProtectedRoute />}>
                  <Route path="explore" element={<Explore />} />
                  <Route path="topcourses" element={<Topcourse />} />
                  <Route path="showpage/:id" element={<CoursePage />} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="profile" element={<Profile />} />
                  <Route
                    path="updateprofile/:id"
                    element={<UpdateProfileForm />}
                  />

                  <Route path="instructor" element={<InstructorLayout />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route
                      path="earingdashboard"
                      element={<EaringDashboard />}
                    />
                    <Route path="addcourse" element={<AddCourseForm />} />
                    <Route path="editcourse/:id" element={<EditCourseForm />} />
                  </Route>

                  <Route path="watchcourse/:id" element={<WatchCourse />} />

                  <Route
                    path="video/:course_id/:video_id/summary"
                    element={<Summary />}
                  />

                  <Route
                    path="video/:course_id/:video_id/note"
                    element={<Notes />}
                  />

                  <Route path="QAPage/:id" element={<QAPage />} />

                  <Route path="history" element={<History />} />
                  <Route path="cart" element={<Cart />} />

                  <Route path="admin" element={<AdminLayout />}>
                    <Route path="alluser" element={<AllUser />} />
                    <Route path="edituserform/:id" element={<EditUserForm />} />
                  </Route>
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </AuthInitializer>
        </NetworkStatus>
      </BrowserRouter>
    </QueryClientProvider>
  </Provider>,
);

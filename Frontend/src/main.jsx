import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "../src/context/store.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// pages
import {
  Home,
  Profile,
  Explore,
  CoursePage,
  Dashboard,
  Signup,
  Login,
  VerifyOtpThenPassword,
  WatchCourse,
  UpdateProfileForm,
  Wishlist,
  EaringDashboard,
  QAPage,
  AllUser,
  EditUserForm,
  History,
  Cart,
  CartPurchase,
} from "./Pages/index.js";
import {
  InstructorLayout,
  AddCourseForm,
  EditCourseForm,
  AuthLayout,
  AdminLayout,
} from "./components/index.js";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<App />}>
              {/* homepage */}
              <Route index element={<Home />} />
              {/* explore page */}
              <Route path="explore" element={<Explore />} />
              {/* show course page */}
              <Route path="showpage/:id" element={<CoursePage />} />
              {/* wishlist page */}
              <Route path="wishlist" element={<Wishlist />} />
              {/* profile page */}
              <Route path="profile" element={<Profile />} />
              {/* update profile form page */}
              <Route path="updateprofile/:id" element={<UpdateProfileForm />} />
              {/* instructor pages */}
              <Route path="instructor" element={<InstructorLayout />}>
                {/* instructor dashbaord page */}
                <Route path="dashboard" element={<Dashboard />} />
                {/* Earing Dashboard page */}
                <Route path="earingdashboard" element={<EaringDashboard />} />
                {/* add course form page */}
                <Route path="addcourse" element={<AddCourseForm />} />
                {/* edit course form page */}
                <Route path="editcourse/:id" element={<EditCourseForm />} />
              </Route>
              {/* auth pages */}
              <Route path="auth" element={<AuthLayout />}>
                {/* signup page */}
                <Route path="signup" element={<Signup />} />
                {/* login page */}
                <Route path="login" element={<Login />} />
              </Route>
              {/* verify buy page */}
              <Route path="verifybuy/:id" element={<VerifyOtpThenPassword />} />
              {/* watch page */}
              <Route path="watchcourse/:id" element={<WatchCourse />} />
              {/* Q&A page */}
              <Route path="QAPage/:id" element={<QAPage />} />
              {/* history page */}
              <Route path="history" element={<History />} />
              {/* cart page */}
              <Route path="cart" element={<Cart />} />
              {/* cart purchase page */}
              <Route path="cart/purchase" element={<CartPurchase />} />
              {/* admin pages */}
              <Route path="admin" element={<AdminLayout />}>
                <Route path="alluser" element={<AllUser />} />
                <Route path="edituserform/:id" element={<EditUserForm />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </PersistGate>
  </Provider>,
);

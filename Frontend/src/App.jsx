import { Outlet, useLocation } from "react-router-dom";
import "./App.css";

import { Header, Footer } from "./components/index";
import { GlobalChatbot } from "./components";
import { ChatbotProvider } from "./context/ChatbotContext";
import { useSelector } from "react-redux";

function AppLayout() {
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const excludedRoutes = [
    "/watchcourse",
    "/video",
    "/QAPage",
    "/login",
    "/signup",
  ];

  const hideChatbot = excludedRoutes.some((route) =>
    location.pathname.startsWith(route),
  );

  return (
    <>
      <Header />

      <div className="main-content">
        <Outlet />
      </div>

      <Footer />

      {isAuthenticated && !hideChatbot && <GlobalChatbot />}
    </>
  );
}

function App() {
  return (
    <ChatbotProvider>
      <AppLayout />
    </ChatbotProvider>
  );
}

export default App;

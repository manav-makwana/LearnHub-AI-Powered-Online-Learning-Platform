import { Outlet } from "react-router-dom";
import "./App.css";
import { Header, Footer } from "./components/index";

function App() {
  return (
    <>
      <Header />

      <div className="main-content">
        <Outlet />
      </div>

      <Footer />
    </>
  );
}

export default App;

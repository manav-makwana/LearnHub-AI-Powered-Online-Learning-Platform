import { Outlet } from "react-router-dom";
import "./App.css";
import { Header } from "./components/index";
import { Footer } from "./components/index";
import { useState } from "react";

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

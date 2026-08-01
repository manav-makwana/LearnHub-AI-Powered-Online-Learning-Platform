import { Outlet } from "react-router-dom";
import "./App.css";
import { Header } from "./components/index";
import { Footer } from "./components/index";
import {  useState } from "react";
import { CartContext } from "./context/cartcontext";

function App() {
  
  const [cart, setCart] = useState([]);

  return (
    <>
      <CartContext value={{ cart, setCart }}>
        <Header />
        <div className="main-content">
          <Outlet />
        </div>
        <Footer />
      </CartContext>
    </>
  );
}

export default App;

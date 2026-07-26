import { useState } from "react";
import "./CategarySideBar.css";
import { useNavigate } from "react-router-dom";
import { data } from "../../../public/data";

export default function CategarySideBar() {
  const [openDrawer, setOpenDrawer] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const navigate = useNavigate();

  // all course display
  const handleAllcourse = () => {
    navigate(`/explore`);
  };

  // select category display
  const handleCategory = (cat) => {
    navigate(`/explore?category=${cat}`);
  };

    // select subcategory display
  const handleSubCategory = (sub) => {
    navigate(`/explore?subcategory=${sub}`);
  };

  const toggleSub = (index) => {
    if (activeIndex === index) {
      setActiveIndex(null);
    } else {
      setActiveIndex(index);
    }
  };

  return (
    <>
      <button className="menu-btn" onClick={() => setOpenDrawer(true)}>
        ☰
      </button>

      <div className={`drawer ${openDrawer ? "show" : ""}`}>
        <div className="drawer-header">
          <h1 onClick={handleAllcourse}>All Course</h1>
          <button onClick={() => setOpenDrawer(false)}>✕</button>
        </div>

        <ul className="category-list">
          {data.map((cat, index) => (
            <li key={index}>
              <div className="categorybox">
                <div
                  onClick={() => handleCategory(cat.name)}
                  className="category"
                >
                  {cat.name}
                </div>
                <span className="arrow" onClick={() => toggleSub(index)}>
                  {activeIndex === null ? "⇓" : "⇑"}
                </span>
              </div>

              {activeIndex === index && (
                <ul className="subcategory">
                  {cat.sub.map((s, i) => (
                    <li key={i} onClick={() => handleSubCategory(s)}>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      {openDrawer && (
        <div className="overlay" onClick={() => setOpenDrawer(false)}></div>
      )}
    </>
  );
}

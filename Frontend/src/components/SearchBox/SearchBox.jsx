import { useSearchParams } from "react-router-dom";
import "./SearchBox.css";

function SearchBox() {
  const [searchParams, setSearchParams] = useSearchParams();

  let value = searchParams.get("search") || "";

  // handle any change
  const handleChange = (e) => {
    setSearchParams({ search: e.target.value });
  };

  // clear search
  const clearSearch = () => {
    setSearchParams({});
  };

  return (
    <div className="search-container">
      <div className="search-box">
        <span className="search-icon">🔍</span>

        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder="Search ..."
          className="search-input"
        />

        {value && (
          <button className="clear-btn" onClick={clearSearch}>
            ×
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBox;

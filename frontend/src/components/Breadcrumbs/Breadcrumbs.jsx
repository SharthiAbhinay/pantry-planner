import PropTypes from "prop-types";
import { crumbShape } from "./crumbShape.js";
import "./Breadcrumbs.css";

// Where the user is, with a way back. Earlier steps are buttons;
// the last one is the current page. Renders nothing with fewer than
// 2 items, since a lone crumb would only name the current page.
// items: [{ label, onSelect }], where only the last item has no onSelect
function Breadcrumbs({ items }) {
  if (items.length < 2) {
    return null; // nothing to go back to
  }
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumbs_list">
        {items.map((item, index) => (
          <li key={`${index}-${item.label}`} className="breadcrumbs_item">
            {index > 0 && (
              <span className="breadcrumbs_separator" aria-hidden="true">
                ›
              </span>
            )}
            {item.onSelect ? (
              <button
                type="button"
                className="breadcrumbs_link"
                onClick={item.onSelect}
              >
                {item.label}
              </button>
            ) : (
              <span className="breadcrumbs_current" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

Breadcrumbs.propTypes = {
  items: PropTypes.arrayOf(crumbShape).isRequired,
};

export default Breadcrumbs;

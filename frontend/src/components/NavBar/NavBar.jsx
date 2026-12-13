import { useEffect, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import "./NavBar.css";

// Shape of one screen link, shared by top-level links and menu items
const viewShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  requiresLogin: PropTypes.bool,
});

// A nav button that opens a dropdown of screens.
// Closes on choosing an item, clicking outside, or pressing Esc.
function NavMenu({ menu, currentView, onNavigate }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null); // wraps the button and the list, for outside clicks
  const buttonRef = useRef(null); // focus returns here after Esc
  const listId = useId(); // links the button to its list for screen readers
  const isCurrent = menu.items.some((item) => item.id === currentView); // highlight the menu when on one of its screens

  // While open, listen for clicks outside the menu and the Esc key
  useEffect(() => {
    if (!open) {
      return; // nothing to listen for while closed
    }
    // Close when a click lands outside the menu
    function handlePointerDown(event) {
      if (!menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    // Close on Esc and put focus back on the menu button
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current.focus();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      // remove listeners when the menu closes or unmounts
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Go to the chosen screen and close the menu
  function choose(viewId) {
    setOpen(false);
    onNavigate(viewId);
  }

  return (
    <div className="navbar_menu" ref={menuRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`navbar_link${isCurrent ? " navbar_link-active" : ""}`}
        aria-expanded={open} // tells screen readers whether the list is showing
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)} // toggle
      >
        {menu.label}
        {/* chevron drawn as SVG so it stays sharp and matches the text color */}
        <svg
          className="navbar_caret"
          viewBox="0 0 12 12"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M3 4.5 6 7.5 9 4.5" 
            fill="none"
            stroke="currentColor" // follows the button's text color
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul id={listId} className="navbar_dropdown">
          {menu.items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="navbar_dropdown-link"
                aria-current={item.id === currentView ? "page" : undefined}
                onClick={() => choose(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

NavMenu.propTypes = {
  menu: PropTypes.shape({
    label: PropTypes.string.isRequired,
    items: PropTypes.arrayOf(viewShape).isRequired,
  }).isRequired,
  currentView: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

// Top bar: screen links and menus, plus who's logged in and logout, or a
// login button for guests. App passes in the current screen.
function NavBar({
  views,
  currentView,
  onNavigate,
  username,
  onLogin,
  onLogout,
}) {
  return (
    <header className="navbar">
      <span className="navbar_brand">Pantry Planner</span>

      <nav aria-label="Main">
        <ul className="navbar_links">
          {views.map((view) => (
            <li key={view.id}>
              {view.items ? (
                // entry with items -> dropdown menu
                <NavMenu
                  menu={view}
                  currentView={currentView}
                  onNavigate={onNavigate}
                />
              ) : (
                // plain screen link
                <button
                  type="button"
                  className="navbar_link"
                  aria-current={view.id === currentView ? "page" : undefined}
                  onClick={() => onNavigate(view.id)}
                >
                  {view.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="navbar_user">
        {username ? (
          <>
            <span className="navbar_username">Signed in as {username}</span>
            <button type="button" className="navbar_logout" onClick={onLogout}>
              Log out
            </button>
          </>
        ) : (
          <button
            type="button"
            className="navbar_logout"
            aria-current={currentView === "login" ? "page" : undefined}
            onClick={onLogin}
          >
            Log in / Sign up
          </button>
        )}
      </div>
    </header>
  );
}

NavBar.propTypes = {
  views: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      requiresLogin: PropTypes.bool, // missing on menus
      items: PropTypes.arrayOf(viewShape), // present only on menus
    }),
  ).isRequired,
  currentView: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
  username: PropTypes.string, // missing for guests
  onLogin: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

export default NavBar;
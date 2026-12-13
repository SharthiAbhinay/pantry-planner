import { Fragment, useEffect, useState } from "react";
import { getCurrentUser, logout } from "../../api/auth.js";
import AuthForm from "../AuthForm/AuthForm.jsx";
import NavBar from "../NavBar/NavBar.jsx";
import HomePage from "../HomePage/HomePage.jsx";
import "./App.css";
import RecipeBrowser from "../RecipeBrowser/RecipeBrowser.jsx";
import MealPlanList from "../MealPlanList/MealPlanList.jsx";
import PantryManager from "../PantryManager/PantryManager.jsx";
import PantrySearch from "../PantrySearch/PantrySearch.jsx";
import GroceryListIndex from "../GroceryListIndex/GroceryListIndex.jsx";
import HelpPage from "../HelpPage/HelpPage.jsx";

// The nav, in the same order as the home page flow. An entry with `items`
// is a dropdown menu; the rest are single screens. Guests can open screens
// that don't require login; the rest send them to log in first.
const VIEWS = [
  { id: "home", label: "Home", requiresLogin: false },
  { id: "pantry", label: "Pantry", requiresLogin: true }, // step 1
  { id: "plans", label: "Meal plans", requiresLogin: true }, // step 2
  {
    id: "recipes-menu", // menu only, not a screen
    label: "Recipes", // step 3
    items: [
      { id: "recipes", label: "All recipes", requiresLogin: false }, // option A
      {
        id: "pantry-search",
        label: "Recipes from pantry",
        requiresLogin: true,
      }, // option B
    ],
  },
  { id: "grocery", label: "Grocery lists", requiresLogin: true }, // step 4
  { id: "help", label: "How to use", requiresLogin: false },
];

// Every screen in one flat list, so menu items can be looked up by id
const ALL_VIEWS = VIEWS.flatMap((view) => view.items ?? [view]);

const DEFAULT_TAGLINE = "Plan your week from what you already have.";

function App() {
  // undefined = still checking the session; null = logged out (a guest)
  const [user, setUser] = useState(undefined);
  const [view, setView] = useState("home");
  // Where to go after logging in, and why we asked
  const [afterLogin, setAfterLogin] = useState(null);
  const [loginReason, setLoginReason] = useState(DEFAULT_TAGLINE);
  const [error, setError] = useState("");
  // View whose in-page button brought the user here (only "home" for now);
  // null after a nav bar or breadcrumb click, which means no trail
  const [cameFrom, setCameFrom] = useState(null);
  // Bumped on every navigate so the page remounts on its list view,
  // even when the user clicks the nav link for the screen they're on
  const [navKey, setNavKey] = useState(0);

  // On first load, check whether the browser already has a login session
  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => {
        setUser(null);
        setError("Couldn't reach the server. Try refreshing the page.");
      });
  }, []);

  function showLogin(nextView, reason) {
    setAfterLogin(nextView);
    setLoginReason(reason);
    setView("login");
  }

  // Go to a screen. `from` is the view whose in-page button was clicked,
  // which becomes the first breadcrumb; nav bar and breadcrumb clicks pass
  // nothing, which clears the trail. Guests who open a member-only screen
  // are asked to log in first, then taken straight to that screen.
  function navigate(viewId, from = null) {
    setCameFrom(from); // set before the login check, so it survives the login detour
    setNavKey((key) => key + 1); // remount the page, even if it's the current one
    const target = ALL_VIEWS.find((v) => v.id === viewId); // includes menu items
    if (target?.requiresLogin && !user) {
      showLogin(
        viewId,
        `Log in or create a free account to use ${target.label}.`,
      );
      return;
    }
    setView(viewId);
  }

  // For actions that need an account, like Add to plan
  function requireLogin() {
    showLogin(
      view,
      "Log in or create a free account to add recipes to a meal plan.",
    );
  }

  function handleAuthenticated(newUser) {
    setUser(newUser);
    setView(afterLogin ?? "home");
    setAfterLogin(null);
    setLoginReason(DEFAULT_TAGLINE);
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      // Back to the public home page even if the request failed
      setUser(null);
      setView("home");
    }
  }

  // Crumbs before the current page: a link back to where the user came from,
  // or none after a nav bar click
  const origin = ALL_VIEWS.find((v) => v.id === cameFrom);
  const trail = origin
    ? [{ label: origin.label, onSelect: () => navigate(origin.id) }] // clicking it clears the trail
    : [];

  function renderView() {
    const isLoggedIn = Boolean(user);

    if (view === "login") {
      return (
        <section className="app_auth" aria-labelledby="auth-title">
          <h1 id="auth-title" className="app_title">
            Pantry Planner
          </h1>
          <p className="app_tagline">{loginReason}</p>
          <AuthForm onAuthenticated={handleAuthenticated} />
        </section>
      );
    }
    if (view === "home") {
      return (
        <HomePage
          isLoggedIn={isLoggedIn}
          onNavigate={(viewId) => navigate(viewId, "home")} // cards record Home as the origin
        />
      );
    }
    if (view === "recipes") {
      return (
        <RecipeBrowser
          isLoggedIn={isLoggedIn}
          onLoginRequired={requireLogin}
          trail={trail}
        />
      );
    }
    if (view === "plans") {
      return <MealPlanList trail={trail} />;
    }
    if (view === "pantry") {
      return <PantryManager trail={trail} />;
    }
    if (view === "pantry-search") {
      return <PantrySearch trail={trail} />;
    }
    if (view === "grocery") {
      return <GroceryListIndex trail={trail} />;
    }
    if (view === "help") {
      return <HelpPage />;
    }
    return null;
  }

  if (user === undefined) {
    return (
      <main className="app_main">
        <p className="app_status">Loading…</p>
      </main>
    );
  }

  return (
    <>
      <NavBar
        views={VIEWS}
        currentView={view}
        onNavigate={navigate}
        username={user?.username}
        onLogin={() => showLogin("home", DEFAULT_TAGLINE)}
        onLogout={handleLogout}
      />
      <main className="app_main">
        {error && (
          <p className="app_error" role="alert">
            {error}
          </p>
        )}
        {/* new key on each navigate -> page remounts and opens on its list view */}
        <Fragment key={navKey}>{renderView()}</Fragment>
      </main>
    </>
  );
}

App.propTypes = {};
export default App;

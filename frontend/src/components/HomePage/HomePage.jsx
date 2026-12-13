import PropTypes from "prop-types";
import "./HomePage.css";

// The app's flow, in the order a user should follow it.
// Each step can link to one or more screens; ids match VIEWS in App.jsx.
const STEPS = [
  {
    title: "Stock your pantry", // step 1: record what's on hand
    text: "Add what you have at home and when it needs to be used, so it gets cooked before it goes bad.",
    actions: [{ view: "pantry", label: "Open your pantry" }],
  },
  {
    title: "Start a meal plan", // step 2: create the plan recipes go into
    text: "Create a plan for the week. You'll fill in breakfast, lunch, and dinner next.",
    actions: [{ view: "plans", label: "Create a meal plan" }],
  },
  {
    title: "Fill your week with recipes", // step 3: two ways to find recipes
    text: "Browse every recipe, or see what you can make with what you have. Choose Add to plan on any recipe.",
    actions: [
      { view: "recipes", label: "Browse all recipes" }, // full catalog with filters
      { view: "pantry-search", label: "Recipes from your pantry" }, // ranked by pantry coverage
    ],
  },
  {
    title: "Make your grocery list", // step 4: shop only for the gaps
    text: "Turn a meal plan into a list of only what you still need. Anything in your pantry is left off.",
    actions: [{ view: "grocery", label: "Create a grocery list" }],
  },
];

// Landing page anyone can see: walks through the app's four steps in order,
// with a button to jump to each one
function HomePage({ isLoggedIn, onNavigate }) {
  return (
    <section className="home" aria-labelledby="home-title">
      <h1 id="home-title" className="home_title">
        Plan meals from what you already have
      </h1>
      <p className="home_intro">
        Pantry Planner helps you cook at home and waste less food.
        {/* guests get a nudge that browsing works without an account */}
        {!isLoggedIn &&
          " Browse recipes now, and create a free account when you're ready to plan."}
      </p>

      {/* ordered list, so screen readers announce "1 of 4" etc. */}
      <ol className="home_steps">
        {STEPS.map((step) => (
          <li key={step.title} className="home_step">
            <h2 className="home_step-title">{step.title}</h2>
            <p className="home_step-text">{step.text}</p>
            <div className="home_step-actions">
              {step.actions.map((action, actionIndex) => (
                <button
                  key={action.view}
                  type="button"
                  // first action is the main one; any extra is an outline alternative
                  className={`home_step-button${actionIndex > 0 ? " home_step-button-secondary" : ""}`}
                  onClick={() => onNavigate(action.view)} // App handles the login check
                >
                  {action.label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

HomePage.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

export default HomePage;

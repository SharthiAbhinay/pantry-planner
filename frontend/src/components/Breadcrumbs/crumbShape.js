import PropTypes from "prop-types";

// One breadcrumb: a label, plus onSelect on every crumb except the current page.
// Lives in its own file so Breadcrumbs.jsx only exports a component
// (react-refresh lint rule). Used by Breadcrumbs and every `trail` prop.
export const crumbShape = PropTypes.shape({
  label: PropTypes.string.isRequired,
  onSelect: PropTypes.func, // missing on the current page
});

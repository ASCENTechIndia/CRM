
import React from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Savebutton.css";

const SaveButton = ({
  text,
  to,
  onClick,
  customClass = "",
  type = "button",
  loading = false,
  disabled = false,
  style = {},
  active = false
}) => {
  return (
    <button
      className={`save-button btn w-md-auto d-flex align-items-center justify-content-center gap-2 ${active ? "active-btn" : ""} ${customClass}`}
      onClick={onClick}
      type={type}
      disabled={disabled || loading}
      style={style}
    >
      {loading && (
        <span
          className="spinner-border spinner-border-sm"
          role="status"
          aria-hidden="true"
        ></span>
      )}
      {to ? (
        <Link to={to} className="btn-link text-white text-decoration-none">
          {text}
        </Link>
      ) : (
        text
      )}
    </button>
  );
};

export default SaveButton;
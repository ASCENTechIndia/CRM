import React from "react";
import "./RadioButton.css";

const RadioButton = ({ label, name, value, checked, onChange }) => {
  return (
    <label className="radio-label">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="radio-input"
      />
      <span className="custom-radio" />
      {label}
    </label>
  );
};

export default RadioButton;
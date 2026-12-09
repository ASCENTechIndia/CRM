import React, { useState } from "react";
import { BsChevronDown } from "react-icons/bs"; // Dropdown icon
import { FaEye, FaEyeSlash } from "react-icons/fa"; // Password toggle icons
import "./InputField.css";
import Select from "react-select";


const InputField = ({
  field,
  form = {}, // Ensure form is always an object
  label,
  type = "text",
  options = [],
  placeholder = "",
  styleClass = "",
  readOnly = false,
  disabled = false,
  onChange, restrictInput, lightenOnDisable
  
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { name, value } = field;
  const { errors = {}, touched = {},setFieldValue } = form; // Ensure errors & touched are objects

  React.useEffect(() => {
    if (name === "mname" && type === "dropdown") {
      console.log("InputField select debug -> name:", name, "value:", value, "options length:", Array.isArray(options) ? options.length : 0, "firstOption:", options?.[0]);
    }
  }, [name, value, options, type]);

  const showError = touched[name] && errors[name];

   const handleChange = (e) => {
  const val = e.target?.value;
  if (name === "mname") {
    console.log("InputField.handleChange -> name:", name, "newVal:", val);
  }

  if (typeof onChange === "function") {
    onChange(e); // optional external change
  }

  if (typeof restrictInput === "function") {
    restrictInput(e, setFieldValue, name);
  } else if (typeof setFieldValue === "function") {
    setFieldValue(name, val); // ✅ Proper value passed
  }
};


  return (
    <div className={`input-field-wrapper ${styleClass}`}>
      {label && (
        <label className={`input-label ${isFocused ? "focused" : ""}`}>
          {label}
        </label>
      )}

      <div className="input-container">
      {type === "multi-dropdown" ? (
  <Select
  isMulti
  name={name}
  options={options}
  value={options.filter((opt) => value?.includes(opt.value))}
  onChange={(selectedOptions) => {
    const selectedValues = selectedOptions.map((option) => option.value);
    setFieldValue(name, selectedValues);
    if (onChange) onChange(selectedValues);
  }}
  classNamePrefix="select"
  isDisabled={disabled}
  onFocus={() => setIsFocused(true)}
  onBlur={() => setIsFocused(false)}
  styles={{
    control: (provided) => ({
      ...provided,
      backgroundColor: "#dee2e69c", 
      borderRadius: "8.07781px",
      minHeight: "50px", 
      fontSize: "14px", 
      padding: "0 10px",
      color: "#555555",
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: "#dee2e69c", 
      borderRadius: "8.07781px",
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#f1f1f1" : "transparent", 
      color: state.isSelected ? "#333" : "#555",
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: "#f1f1f1", 
      borderRadius: "6px",
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: "#333", 
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: "#999", 
    }),
  }}
/>

) : type === "dropdown" ? (
  <>
    <select
      {...field}
      className={`input-dropdown form-select ${disabled && lightenOnDisable ? "light-disabled" : ""}`}
      value={value || ""}
      onChange={disabled ? undefined : handleChange}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      disabled={disabled}
    >
      <option value="">{placeholder || "Select an option"}</option>
          {Array.isArray(options) ? (
      options.map((option, index) => (
        <option key={option.value || index} value={option.value}>
          {option.label}
        </option>
      ))
    ) : (
      <option disabled>Invalid options</option>
    )}

    </select>
    <BsChevronDown className="dropdown-icon" />
  </>
    ): (
          <>
            <input
              {...field}
                value={field.value || ""}
              type={
                type === "password"
                  ? showPassword
                    ? "text"
                    : "password"
                  : type
              }
              className={`input-field form-control ${
                showError ? "error-border" : ""
              }`}
              onChange={handleChange} // Trigger the onChange
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={placeholder}
              readOnly={readOnly}
              disabled={disabled}
              style={
                readOnly || disabled
                  ? { pointerEvents: "none", backgroundColor: "#f5f5f5" }
                  : {}
              }
            />
            {type === "password" && (
              <span
                className="password-toggle-icon"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            )}
          </>
        )}
      </div>

      {/* {showError && <p className="error-message">{errors[name]}</p>} */}
    </div>
  );
};

export default InputField;


import React from 'react';
import PropTypes from 'prop-types';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Label.css'; // Import the CSS file

const Label = ({ text, className }) => {
  return (
    <label className={`label d-block w-md-auto ${className}`}>
      {text}
    </label>
  );
};

Label.propTypes = {
  text: PropTypes.string.isRequired,
  className: PropTypes.string, // Optionally accept a className for additional styles
};

Label.defaultProps = {
  className: '', // Default to no additional class
};

export default Label;


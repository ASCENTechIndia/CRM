export const inputHandlers = {
 amount: (e, setFieldValue, fieldName) => {
    let value = e.target.value;

    // Remove any invalid characters
    value = value.replace(/[^0-9.]/g, "");

    // Prevent multiple dots
    const parts = value.split(".");
    if (parts.length > 2) {
      value = parts[0] + "." + parts[1];
    }

    // Optional: limit decimal to 2 places
    if (parts[1]?.length > 2) {
      value = parts[0] + "." + parts[1].slice(0, 2);
    }

    setFieldValue(fieldName, value);
  },

  // add more handlers if needed
  integer: (e, setFieldValue, fieldName) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setFieldValue(fieldName, value);
    }
  },


  // Allow only alphabets and spaces for name fields
  name: (setter) => (e) => {
    const value = e.target.value;
    if (/^[a-zA-Z\u0900-\u097F\u00C0-\u024F\u1E00-\u1EFF ]*$/.test(value)) {
      setter(value);
    }
  },

  // Allow only digits for phone
 phone: (e, setFieldValue, fieldName) => {
  const value = e.target.value;

  // Allow only digits and limit to 10 characters
  if (/^\d*$/.test(value) && value.length <= 10) {
    setFieldValue(fieldName, value);
  }
}


};

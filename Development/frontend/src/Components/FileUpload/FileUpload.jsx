import React, { useState } from "react";
import { useFormikContext } from "formik";
import "./FileUpload.css";
import { X } from "lucide-react";

const FileUpload = ({
  disabled,
  name = "file",
  multiple = false,
  onChange,
}) => {
  const formik = useFormikContext();
  const { setFieldValue } = formik;
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [hasInteracted, setHasInteracted] = useState(false);  // Track user interaction

  const showError = hasInteracted || formik.submitCount > 0;

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    setHasInteracted(true);

    if (files.length > 0) {
      for (let file of files) {
        const fileType = file.type;
        const fileSizeKB = file.size / 1024;

        if (fileType.startsWith("image/") && fileSizeKB > 300) {
          alert(`Image "${file.name}" exceeds 300 KB. Please choose a smaller image.`);
          setSelectedFiles([]);
          setFieldValue(name, "");
          return;
        }

        if (fileType === "application/pdf" && fileSizeKB > 300) {
          alert(`PDF "${file.name}" exceeds 300 KB. Please choose a smaller PDF.`);
          setSelectedFiles([]);
          setFieldValue(name, "");
          return;
        }
      }

      setSelectedFiles(files);
      setFieldValue(name, multiple ? files : files[0]);

      if (onChange) onChange(multiple ? files : files[0]);
    }

    event.target.value = ""; // Allow selecting same file again
  };

  const handleFileRemove = (index) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);
    setFieldValue(
      name,
      updatedFiles.length ? (multiple ? updatedFiles : updatedFiles[0]) : ""
    );
    setHasInteracted(true);
  };

  return (
    <div className="file-upload-container">
      <div className="file-upload-box">
        <label className="upload-button">
          Choose {multiple ? "Files" : "File"}
          <input
            type="file"
            accept="application/pdf,image/*"
            multiple={multiple}
            onChange={handleFileChange}
            className="hidden-input"
            disabled={disabled}
          />
        </label>
      </div>

      {selectedFiles.length > 0 ? (
        <div className="file-info-container">
          {selectedFiles.map((file, index) => (
            <div key={index} className="file-item">
              <span className="file-name">{file.name}</span>
              <X
                className="cancel-icon"
                onClick={() => handleFileRemove(index)}
              />
            </div>
          ))}
        </div>
      ) : (
        <span className="no-file-text">No file chosen</span>
      )}

      {/* Show Formik field error */}
      {showError && formik.errors[name] && (
        <div className="text-danger">{formik.errors[name]}</div>
      )}
    </div>
  );
};

export default FileUpload;

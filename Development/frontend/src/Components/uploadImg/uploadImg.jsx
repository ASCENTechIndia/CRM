// import React, { useState } from "react";
// import "./uploadImg.css"; // Keep your existing styles
// import "bootstrap/dist/css/bootstrap.min.css"; // Ensure Bootstrap is imported

// const UploadImg = ({ disabled, icon: Icon, labelText, fileTypeText, buttonLabel, onFileUpload, previewImage }) => {
//   const [file, setFile] = useState(null);
//   const [imagePreview, setImagePreview] = useState(null);
//   const [error, setError] = useState(null);
//   const uniqueId = `file-upload-${Math.random().toString(36).substr(2, 9)}`; // Generate a unique ID

//   // Handle file upload
//   const handleFileChange = (event) => {
//     const selectedFile = event.target.files[0];

//     if (selectedFile) {
//       const fileType = selectedFile.type;
//       if (!["image/png", "image/jpeg"].includes(fileType)) {
//         setError("Only PNG and JPEG files are allowed.");
//         setFile(null);
//         setImagePreview(null);
//         onFileUpload(null); // Inform parent that no valid file is selected
//         return;
//       }

//       // Clear any previous error
//       setError(null);
//       setFile(selectedFile);

//       // Generate preview
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(selectedFile);

//       // Inform parent (Formik) about the uploaded file
//       onFileUpload(selectedFile);
//     }
//   };

//   return (
//     <div className="container upload-container">
//       <div className="row align-items-center upload-wrapper">
//         {/* Image Section */}
//         <div className="col-md-6 image-section">
//           <div className="upload-img">
//             <div className="pandit-chayachitra">{fileTypeText}</div>

//             <div className="rectangle-9"></div>
//             <div className="rectangle-10"></div>

//             {/* Image Preview */}
//             <div className="image-preview d-flex justify-content-center align-items-center">
//   {(imagePreview || previewImage) ? (
//     <img src={imagePreview || previewImage} alt="preview" />
//   ) : (
//     Icon && <Icon size={50} color="#58707E" />
//   )}
// </div>


//           </div>
//         </div>

//         {/* Text & Button Section */}
//         <div className="col-md-6 text-button-section">
//           <div className="text-section">
//             <div className="click-photo">{labelText}</div>
//             <div className="no-file-chosen">{file ? file.name : "No file chosen"}</div>
//             {error && <p className="error-message text-danger">{error}</p>}
//           </div>

//           {/* File Upload Button */}
//           <div className="frame-7">
//             <input
//               type="file"
//               accept="image/png, image/jpeg"
//               id={uniqueId} // Assign unique ID
//               onChange={handleFileChange}
//               style={{ display: "none" }}
//               disabled={disabled}
//             />
//             <label htmlFor={uniqueId} className="choose-file btn btn-primary">
//               {buttonLabel || "Choose File"}
//             </label>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UploadImg;



// import React, { useState } from "react";
// import "./uploadImg.css";
// import "bootstrap/dist/css/bootstrap.min.css";

// const UploadImg = ({
//   disabled,
//   icon: Icon,
//   labelText,
//   fileTypeText,
//   buttonLabel,
//   onFileUpload,
//   previewImage,
//   defaultDocumentImage, // ✅ new prop for default PDF image
// }) => {
//   const [file, setFile] = useState(null);
//   const [imagePreview, setImagePreview] = useState(null);
//   const [isPDF, setIsPDF] = useState(false); // ✅ Track if uploaded file is a PDF
//   const [error, setError] = useState(null);
//   const uniqueId = `file-upload-${Math.random().toString(36).substr(2, 9)}`;

//   const handleFileChange = (event) => {
//     const selectedFile = event.target.files[0];

//     if (selectedFile) {
//       const fileType = selectedFile.type;

//       // ✅ Accept only image/jpeg, image/png, application/pdf
//       if (!["image/png", "image/jpeg", "application/pdf"].includes(fileType)) {
//         setError("Only PNG, JPEG or PDF files are allowed.");
//         setFile(null);
//         setImagePreview(null);
//         onFileUpload(null);
//         return;
//       }

//       setError(null);
//       setFile(selectedFile);
//       setIsPDF(fileType === "application/pdf");

//       if (fileType.startsWith("image/")) {
//         const reader = new FileReader();
//         reader.onloadend = () => setImagePreview(reader.result);
//         reader.readAsDataURL(selectedFile);
//       } else {
//         setImagePreview(null); // No preview for PDF
//       }

//       onFileUpload(selectedFile);
//     }
//   };

//   return (
//     <div className="container upload-container">
//       <div className="row align-items-center upload-wrapper">
//         {/* Image or Icon Section */}
//         <div className="col-md-6 image-section">
//           <div className="upload-img">
//             <div className="pandit-chayachitra">{fileTypeText}</div>
//             <div className="rectangle-9"></div>
//             <div className="rectangle-10"></div>

//             <div className="image-preview d-flex justify-content-center align-items-center">
//               {file ? (
//                 isPDF ? (
//                   <img src={defaultDocumentImage} alt="PDF Preview" style={{ width: "80px" }} />
//                 ) : (
//                   <img src={imagePreview} alt="Image Preview" />
//                 )
//               ) : previewImage ? (
//                 <img src={previewImage} alt="Preview" />
//               ) : Icon ? (
//                 <Icon size={50} color="#58707E" />
//               ) : null}
//             </div>
//           </div>
//         </div>

//         {/* Info & Button Section */}
//         <div className="col-md-6 text-button-section">
//           <div className="text-section">
//             <div className="click-photo">{labelText}</div>
//             <div className="no-file-chosen">{file ? file.name : "No file chosen"}</div>
//             {error && <p className="error-message text-danger">{error}</p>}
//           </div>

//           <div className="frame-7">
//             <input
//               type="file"
//               accept="image/png, image/jpeg, application/pdf"
//               id={uniqueId}
//               onChange={handleFileChange}
//               style={{ display: "none" }}
//               disabled={disabled}
//             />
//             <label htmlFor={uniqueId} className="choose-file btn btn-primary">
//               {buttonLabel || "Choose File"}
//             </label>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UploadImg;
import React, { useState } from "react";
import "./uploadImg.css";
import "bootstrap/dist/css/bootstrap.min.css";

const UploadImg = ({
  disabled,
  icon: Icon,
  labelText,
  fileTypeText,
  buttonLabel,
  onFileUpload,
  previewImage,
  accept = "image/*", // ✅ default to image files
}) => {
  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const uniqueId = `file-upload-${Math.random().toString(36).substr(2, 9)}`;

 const handleFileChange = (event) => {
  const selectedFile = event.target.files[0];

  if (selectedFile) {
    const fileType = selectedFile.type;
    const fileSizeKB = selectedFile.size / 1024;

    // ✅ Image validation
    if (accept.includes("image") && !fileType.startsWith("image/")) {
      alert("Only image files (PNG, JPEG, etc.) are allowed.");
      setFile(null);
      setImagePreview(null);
      onFileUpload(null);
      return;
    }

    if (accept.includes("image") && fileSizeKB > 300) {
      alert("Please choose an image up to 300 KB only.");
      setFile(null);
      setImagePreview(null);
      onFileUpload(null);
      return;
    }

    // ✅ PDF validation
    if (fileType === "application/pdf" && fileSizeKB > 300) {
      alert("PDF file size should not exceed 300 KB.");
      setFile(null);
      setImagePreview(null);
      onFileUpload(null);
      return;
    }

    setFile(selectedFile);

    if (fileType.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setImagePreview(null); // No preview for PDF
    }

    onFileUpload(selectedFile);
  }
};


  return (
    <div className="container upload-container">
      <div className="row align-items-center upload-wrapper">
        {/* Image or Icon Section */}
        <div className="col-md-6 image-section">
          <div className="upload-img">
            <div className="pandit-chayachitra">{fileTypeText}</div>
            <div className="rectangle-9"></div>
            <div className="rectangle-10"></div>

            <div className="image-preview d-flex justify-content-center align-items-center">
              {imagePreview ? (
                <img src={imagePreview} alt="Image Preview" />
              ) : previewImage ? (
                <img src={previewImage} alt="Preview" />
              ) : Icon ? (
                <Icon size={50} color="#58707E" />
              ) : null}
            </div>
          </div>
        </div>

        {/* Info & Button Section */}
        <div className="col-md-6 text-button-section">
          <div className="text-section">
            <div className="click-photo">{labelText}</div>
            <div className="no-file-chosen">
              {file ? file.name : "No file chosen"}
            </div>
          </div>

          <div className="frame-7">
            <input
              type="file"
              accept={accept}
              id={uniqueId}
              onChange={handleFileChange}
              style={{ display: "none" }}
              disabled={disabled}
            />
        <label
  htmlFor={disabled ? "" : uniqueId} // prevents triggering input when disabled
  className={`choose-file btn btn-primary ${disabled ? "disabled-label" : ""}`}
  style={disabled ? { pointerEvents: "none", opacity: 0.5, cursor: "not-allowed" } : {}}
>
  {buttonLabel || "Choose File"}
</label>

          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadImg;

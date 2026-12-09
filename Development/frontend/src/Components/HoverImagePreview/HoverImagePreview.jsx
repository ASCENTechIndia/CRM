import React from "react";
import "./HoverImagePreview.css";

const HoverImagePreview = ({ image }) => {
  const fallbackImage = "/default-image-icon.png";

  const handleError = (e) => {
    e.target.onerror = null;
    e.target.src = fallbackImage;
  };

  // 🧼 Clean malformed base64 prefix safely
  const cleanedImage = (() => {
    if (!image) return null;

    if (image.startsWith("data:image")) {
      // valid prefix
      return image;
    }

    // fix known malformed formats
    const cleaned = image.replace(/^dataimage\/[a-z]+base64[\/,:]*/, "");
    return `data:image/jpeg;base64,${cleaned}`;
  })();

  return (
    <a
      href={cleanedImage || "#"}
      target={cleanedImage ? "_blank" : undefined}
      rel="noopener noreferrer"
      title={cleanedImage ? "Click to view image" : "No image available"}
      style={{ display: "inline-block" }}
    >
      <img
        src={cleanedImage || fallbackImage}
        alt="Preview"
        style={{
          width: "30px",
          height: "30px",
          objectFit: "cover",
          cursor: "pointer",
          border: "1px solid #ccc",
          borderRadius: "4px",
        }}
        onError={handleError}
      />
    </a>
  );
};

export default HoverImagePreview;

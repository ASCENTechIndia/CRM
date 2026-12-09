import { useState, useEffect } from "react";

const PhotoPreview = ({ image }) => {
  const [preview, setPreview] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Default image if no image is provided
  const defaultImage = "https://dummyimage.com/150";
  const imageUrl =
  typeof image === "string" && image.startsWith("data:")
    ? image
    : image
    ? `data:image/jpeg;base64,${image}`
    : defaultImage;


  // Detect screen size for mobile behavior
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize(); // initialize on load
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="photo-preview-wrapper position-relative">
      {/* Big Preview for Desktop (on hover) OR Modal for Mobile (on click) */}
      {(preview && !isMobile) && (
        <div className="large-preview-desktop" style={{ backgroundImage: `url(${imageUrl})` }} />
      )}

      {/* Modal-style preview for mobile */}
      {preview && isMobile && (
        <div className="modal-backdrop" onClick={() => setPreview(false)}>
          <div className="modal-image" style={{ backgroundImage: `url(${imageUrl})` }} />
        </div>
      )}

      {/* Small Image Frame */}
      <div
        className="small-frame"
        onMouseEnter={() => !isMobile && setPreview(true)}
        onMouseLeave={() => !isMobile && setPreview(false)}
        onClick={() => isMobile && setPreview(true)}
        style={{ backgroundImage: `url(${imageUrl})` }}
      ></div>

      <style jsx>{`
        .small-frame {
          width: 80vw;
          max-width: 270px;
          height: 50vw;
          max-height: 270px;
          border: 2px dashed #aaa;
          background-size: cover;
          background-position: center;
          cursor: pointer;
          margin-top: 50px;
        }

        .large-preview-desktop {
          position: absolute;
          right: 120%;
          width: 90vw;
          max-width: 500px;
          height: 90vw;
          max-height: 500px;
          border: 2px solid #000;
          background-size: cover;
          background-position: center;
          z-index: 1000;
        }

        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-image {
          width: 90vw;
          height: 90vw;
          max-width: 500px;
          max-height: 500px;
          background-size: cover;
          background-position: center;
          border: 4px solid white;
        }
      `}</style>
    </div>
  );
};

export default PhotoPreview;
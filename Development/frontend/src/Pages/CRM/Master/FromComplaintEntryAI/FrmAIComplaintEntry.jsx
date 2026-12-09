
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../../Context/AuthContext";

import {
  previewComplaintLocation,
  geocodeComplaintAddress,
  createAIComplaint,
  uploadComplaintAttachment,
  getAIComplaintStatus,
} from "../../../../aiComplaintApi";
import "./FrmAIComplaintEntry.css";

const getResponseData = (response) => response?.data?.data || response?.data || {};

const getUserName = (user) =>
  user?.name ||
  user?.citizenName ||
  user?.fullName ||
  user?.userName ||
  "";

const getUserMobile = (user) =>
  user?.mobileNumber ||
  user?.mobile ||
  user?.phone ||
  user?.contactNumber ||
  "";

const normalizeCoordinates = (data) => {
  const result = data?.data || data?.result || data?.location || data;

  const latitude =
    result?.latitude ??
    result?.lat ??
    result?.coordinates?.latitude ??
    result?.coordinates?.lat ??
    result?.geometry?.location?.lat;

  const longitude =
    result?.longitude ??
    result?.lng ??
    result?.lon ??
    result?.coordinates?.longitude ??
    result?.coordinates?.lng ??
    result?.geometry?.location?.lng;

  if (
    latitude === undefined ||
    longitude === undefined ||
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude))
  ) {
    return null;
  }

  return {
    latitude: Number(latitude),
    longitude: Number(longitude),
  };
};

const FrmAIComplaintEntry = () => {
  const { user } = useAuth();

  const [activeScreen, setActiveScreen] = useState("entry");

  // Complaint form
  const [citizenName, setCitizenName] = useState(getUserName(user));
  const [mobileNumber, setMobileNumber] = useState(getUserMobile(user));
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  // AI location preview
  const [locationPreview, setLocationPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  // Geocoding
  const [coordinates, setCoordinates] = useState(null);
  const [geocodeLoading, setGeocodeLoading] = useState(false);
  const [geocodeError, setGeocodeError] = useState("");

  // Attachments
  const [imageFile, setImageFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [isRecording, setIsRecording] = useState(false);

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [complaintId, setComplaintId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Status
  const [searchComplaintId, setSearchComplaintId] = useState("");
  const [complaintStatus, setComplaintStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState("");

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const previewRequestRef = useRef(0);

  // Keep citizen details synchronized with login details.
  useEffect(() => {
    setCitizenName(getUserName(user));
    setMobileNumber(getUserMobile(user));
  }, [user]);

  // Debounced AI locality and ward detection.
  useEffect(() => {
    if (description.trim().length < 5) {
      setLocationPreview(null);
      setPreviewError("");
      setPreviewLoading(false);
      return;
    }

    const requestId = ++previewRequestRef.current;

    const timer = setTimeout(async () => {
      try {
        setPreviewLoading(true);
        setPreviewError("");

        const response = await previewComplaintLocation(description.trim());

        // Ignore an older response if the user has typed again.
        if (requestId !== previewRequestRef.current) return;

        setLocationPreview(getResponseData(response));
      } catch (error) {
        if (requestId !== previewRequestRef.current) return;

        setLocationPreview(null);
        setPreviewError(
          error?.response?.data?.message ||
          "Unable to detect the locality. Please try again."
        );
      } finally {
        if (requestId === previewRequestRef.current) {
          setPreviewLoading(false);
        }
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [description]);

  // Geocode the entered address.
  const handleGeocode = async () => {
    if (!address.trim()) {
      setGeocodeError("Please enter an address.");
      return;
    }

    try {
      setGeocodeLoading(true);
      setGeocodeError("");
      setCoordinates(null);

      const response = await geocodeComplaintAddress(address.trim());
      const data = getResponseData(response);
      const coords = normalizeCoordinates(data);

      if (!coords) {
        throw new Error(
          "The geocode response did not contain recognizable latitude and longitude."
        );
      }

      setCoordinates(coords);
    } catch (error) {
      setGeocodeError(
        error?.response?.data?.message ||
        error.message ||
        "Unable to find the address."
      );
    } finally {
      setGeocodeLoading(false);
    }
  };

  // Select image.
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    setImageFile(file);
  };

  // Start voice recording.
  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Audio recording is not supported in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const recorder = new MediaRecorder(stream);

      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        const extension = audioBlob.type.includes("ogg")
          ? "ogg"
          : audioBlob.type.includes("mp4")
          ? "m4a"
          : "webm";

        const file = new File(
          [audioBlob],
          `complaint-audio-${Date.now()}.${extension}`,
          { type: audioBlob.type }
        );

        setAudioFile(file);

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch (error) {
      alert(error.message || "Unable to start audio recording.");
    }
  };

  // Stop voice recording.
  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    setIsRecording(false);
  };

  // Submit complaint and then upload attachments.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setComplaintId("");

    if (!citizenName.trim()) {
      setErrorMessage("Please enter citizen name.");
      return;
    }

    if (!/^[0-9]{10}$/.test(mobileNumber.trim())) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!address.trim()) {
      setErrorMessage("Please enter the complaint address.");
      return;
    }

    if (!description.trim()) {
      setErrorMessage("Please enter complaint description.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        citizen_name: citizenName.trim(),
        mobile_number: mobileNumber.trim(),
        address: address.trim(),
        description: description.trim(),
        latitude: coordinates?.latitude ?? null,
        longitude: coordinates?.longitude ?? null,
        location_mode: "advanced",
        has_voice_attachment: Boolean(audioFile),
        has_pending_media: Boolean(imageFile || audioFile),
        turnstile_token: "",
      };

      const response = await createAIComplaint(payload);
      const result = getResponseData(response);

      const newComplaintId = result.complaint_id;

      if (!newComplaintId) {
        throw new Error(
          "Complaint response did not contain a complaint ID."
        );
      }

      setComplaintId(newComplaintId);

      // Upload selected files after complaint creation.
      const attachments = [imageFile, audioFile].filter(Boolean);

      for (const file of attachments) {
        await uploadComplaintAttachment(newComplaintId, file);
      }

      // Fetch the latest status after uploads are complete.
      const statusResponse = await getAIComplaintStatus(newComplaintId);
      const latestStatus = getResponseData(statusResponse);

      setComplaintStatus(latestStatus);
      setSearchComplaintId(newComplaintId);

      setSuccessMessage(
        `Complaint registered successfully. Complaint ID: ${newComplaintId}`
      );

      setActiveScreen("status");
    } catch (error) {
      console.error("AI complaint submission error:", error);

      setErrorMessage(
        error?.response?.data?.message ||
        error.message ||
        "Unable to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Search complaint status.
  const handleStatusSearch = async (event) => {
    event.preventDefault();

    if (!searchComplaintId.trim()) {
      setStatusError("Please enter complaint ID.");
      return;
    }

    try {
      setStatusLoading(true);
      setStatusError("");
      setComplaintStatus(null);

      const response = await getAIComplaintStatus(
        searchComplaintId.trim()
      );

      setComplaintStatus(getResponseData(response));
    } catch (error) {
      setStatusError(
        error?.response?.data?.message ||
        "Unable to fetch complaint status."
      );
    } finally {
      setStatusLoading(false);
    }
  };

  const resetForm = () => {
    setAddress("");
    setDescription("");
    setLocationPreview(null);
    setCoordinates(null);
    setImageFile(null);
    setAudioFile(null);
    setGeocodeError("");
    setPreviewError("");
    setErrorMessage("");
    setSuccessMessage("");
  };

  const renderStatus = (status) => {
    if (!status) return null;

    return (
      <div className="card shadow-sm mt-3">
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0">Complaint Status Details</h5>
        </div>

        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <strong>Complaint ID:</strong>
              <p>{status.complaint_id || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Status:</strong>
              <p>{status.status || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Processing Status:</strong>
              <p>{status.processing_status || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Priority:</strong>
              <p>{status.priority || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Department:</strong>
              <p>{status.department || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Category:</strong>
              <p>
                {status.parent_category || "-"}
                {status.sub_category
                  ? ` / ${status.sub_category}`
                  : ""}
              </p>
            </div>

            <div className="col-md-6">
              <strong>Ward:</strong>
              <p>{status.ward || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Assigned Officer:</strong>
              <p>{status.assigned_officer || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Estimated Resolution:</strong>
              <p>
                {status.estimated_resolution_hours != null
                  ? `${status.estimated_resolution_hours} hours`
                  : "-"}
              </p>
            </div>

            <div className="col-12">
              <strong>Complaint Description:</strong>
              <p>{status.description || "-"}</p>
            </div>

            {status.rejection_reason && (
              <div className="col-12">
                <strong>Rejection Reason:</strong>
                <p className="text-danger">{status.rejection_reason}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container-fluid py-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
        <h4 className="mb-2">AI Complaint Management</h4>

        <div className="btn-group">
          <button
            type="button"
            className={`btn ${
              activeScreen === "entry"
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => setActiveScreen("entry")}
          >
            Register Complaint
          </button>

          <button
            type="button"
            className={`btn ${
              activeScreen === "status"
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => setActiveScreen("status")}
          >
            Complaint Status
          </button>
        </div>
      </div>

      {activeScreen === "entry" && (
        <div className="ai-complaint-card">
          <div className="ai-card-header">
            <h5 className="mb-0">Register New Complaint</h5>
          </div>

          <div className="ai-card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">
                    Citizen Name <span className="text-danger">*</span>
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Mobile Number <span className="text-danger">*</span>
                  </label>

                  <input
                    type="tel"
                    maxLength={10}
                    className="form-control"
                    value={mobileNumber}
                    onChange={(e) =>
                      setMobileNumber(e.target.value.replace(/\D/g, ""))
                    }
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">
                    Complaint Description{" "}
                    <span className="text-danger">*</span>
                  </label>

                  <textarea
                    className="form-control"
                    rows="4"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your complaint. Example: Water leakage in Savedi..."
                    required
                  />

                  <div className="mt-2">
                    {previewLoading && (
                      <small className="text-primary">
                        AI is detecting locality and ward...
                      </small>
                    )}

                    {previewError && (
                      <small className="text-danger">
                        {previewError}
                      </small>
                    )}

                    {locationPreview && (
                      <div className="alert alert-info mt-2 mb-0">
                        <strong>AI Location Detection</strong>

                        <div>
                          Locality:{" "}
                          {locationPreview.matched_locality || "-"}
                        </div>

                        <div>
                          Ward:{" "}
                          {locationPreview.ward_label ||
                            locationPreview.ward_no ||
                            "-"}
                        </div>

                        <div>
                          Confidence:{" "}
                          {locationPreview.confidence != null
                            ? `${(
                                Number(locationPreview.confidence) * 100
                              ).toFixed(0)}%`
                            : "-"}
                        </div>

                        {locationPreview.needs_manual_review && (
                          <div className="text-danger mt-1">
                            Manual location review is required.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-12">
                  <hr />
                  <h6>Precise Location</h6>
                </div>

                <div className="col-md-9">
                  <label className="form-label">
                    Complaint Address{" "}
                    <span className="text-danger">*</span>
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setCoordinates(null);
                    }}
                    placeholder="Savedi, Ahilyanagar, Maharashtra 414003"
                    required
                  />
                </div>

                <div className="col-md-3 d-flex align-items-end">
                  <button
                    type="button"
                    className="btn btn-outline-primary w-100"
                    onClick={handleGeocode}
                    disabled={geocodeLoading}
                  >
                    {geocodeLoading ? "Finding..." : "Find Location"}
                  </button>
                </div>

                {geocodeError && (
                  <div className="col-12">
                    <div className="alert alert-warning mb-0">
                      {geocodeError}
                    </div>
                  </div>
                )}

                {coordinates && (
                  <div className="col-12">
                    <div className="alert alert-success mb-0">
                      <strong>Location found successfully</strong>
                      <div>
                        Latitude: {coordinates.latitude}
                      </div>
                      <div>
                        Longitude: {coordinates.longitude}
                      </div>
                    </div>
                  </div>
                )}

                <div className="col-12">
                  <hr />
                  <h6>Attachments</h6>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Upload Image</label>

                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  {imageFile && (
                    <small className="text-success d-block mt-1">
                      Selected: {imageFile.name}
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-danger"
                        onClick={() => setImageFile(null)}
                      >
                        Remove
                      </button>
                    </small>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Voice Complaint</label>

                  <div className="d-flex flex-wrap gap-2">
                    {!isRecording ? (
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={startRecording}
                      >
                        Start Recording
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={stopRecording}
                      >
                        Stop Recording
                      </button>
                    )}

                    {audioFile && (
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => setAudioFile(null)}
                      >
                        Remove Audio
                      </button>
                    )}
                  </div>

                  {audioFile && (
                    <small className="text-success d-block mt-2">
                      Recorded: {audioFile.name}
                    </small>
                  )}
                </div>

                {errorMessage && (
                  <div className="col-12">
                    <div className="alert alert-danger">
                      {errorMessage}
                    </div>
                  </div>
                )}

                {successMessage && (
                  <div className="col-12">
                    <div className="alert alert-success">
                      {successMessage}
                    </div>
                  </div>
                )}

                <div className="col-12 d-flex gap-2 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting || isRecording}
                  >
                    {submitting
                      ? "Submitting Complaint..."
                      : "Submit Complaint"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetForm}
                    disabled={submitting}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeScreen === "status" && (
        <div className="ai-complaint-card">
          <div className="ai-card-header">
            <h5 className="mb-0">Check Complaint Status</h5>
          </div>

          <div className="ai-card-body">
            <form onSubmit={handleStatusSearch}>
              <div className="row g-2">
                <div className="col-md-9">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Complaint ID"
                    value={searchComplaintId}
                    onChange={(e) =>
                      setSearchComplaintId(e.target.value)
                    }
                  />
                </div>

                <div className="col-md-3">
                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={statusLoading}
                  >
                    {statusLoading ? "Searching..." : "Search Status"}
                  </button>
                </div>
              </div>
            </form>

            {statusError && (
              <div className="alert alert-danger mt-3">
                {statusError}
              </div>
            )}

            {renderStatus(complaintStatus)}
          </div>
        </div>
      )}
    </div>
  );
};

export default FrmAIComplaintEntry;

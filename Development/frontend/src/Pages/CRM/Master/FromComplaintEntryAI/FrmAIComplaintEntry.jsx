import React, { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import { useAuth } from "../../../../Context/AuthContext";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import Label from "../../../../Components/Label/Label";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";

import {
  previewComplaintLocation,
  createAIComplaint,
  uploadComplaintAttachment,
  getAIComplaintStatus,
} from "../../../../../aiComplaintApi";
import "./FrmAIComplaintEntry.css";
import { useAIAuth } from "../../../../Context/AIAuthContext";
import TurnstileCaptcha from "../../../../Components/TurnstileCaptcha/TurnstileCaptcha";

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
let googleMapsLoaderPromise;

const loadGoogleMaps = async () => {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error(
      "Google Maps API key is missing. Configure VITE_GOOGLE_MAPS_API_KEY.",
    );
  }

  if (!googleMapsLoaderPromise) {
    setOptions({ key: GOOGLE_MAPS_API_KEY, v: "weekly" });
    googleMapsLoaderPromise = Promise.all([
      importLibrary("maps"),
      importLibrary("geocoding"),
    ]);
  }

  return googleMapsLoaderPromise;
};

const getUserName = (user) =>
  user?.name || user?.citizenName || user?.fullName || user?.userName || "";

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

// ---------- Small inline icons (UI only) ----------
const Svg = ({ children, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const MicIcon = () => (
  <Svg>
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </Svg>
);

const UploadIcon = () => (
  <Svg size={30}>
    <polyline points="16 16 12 12 8 16" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
  </Svg>
);
// --------------------------------------------------

const FrmAIComplaintEntry = () => {
  const { user } = useAuth();
  const { citizen } = useAIAuth();

  const { translate } = useLanguage();

  const [activeScreen, setActiveScreen] = useState("entry");

  // UI-only state for the "precise location" panel
  const [showLocationPanel, setShowLocationPanel] = useState(false);
  const [locationMode, setLocationMode] = useState("address"); // address | map | gps

  // Complaint form
  const [citizenName, setCitizenName] = useState(citizen?.name);
  const [mobileNumber, setMobileNumber] = useState(citizen?.mobile_number);
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  // AI location preview
  const [locationPreview, setLocationPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  // Google Maps picker (loaded only when Find Location is clicked)
  const [coordinates, setCoordinates] = useState(null);
  const [mapVisible, setMapVisible] = useState(false);
  const [mapEverOpened, setMapEverOpened] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [geocodeError, setGeocodeError] = useState("");

  // Google Places autocomplete
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const [placesError, setPlacesError] = useState("");
  const autocompleteSessionRef = useRef(null);
  const autocompleteRequestRef = useRef(0);
  const addressWrapperRef = useRef(null);

  const mapElementRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const geocoderInstanceRef = useRef(null);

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

  // Cloud flare states
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const previewRequestRef = useRef(0);

  // Keep citizen details synchronized with login details.
  useEffect(() => {
    setCitizenName(citizen?.name);
    setMobileNumber(citizen?.mobile_number);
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
            "Unable to detect the locality. Please try again.",
        );
      } finally {
        if (requestId === previewRequestRef.current) {
          setPreviewLoading(false);
        }
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [description]);

  // Fetch Google Places suggestions while the citizen types.
  useEffect(() => {
    const query = address.trim();

    if (query.length < 3) {
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
      setSuggestionsLoading(false);
      setPlacesError("");
      return;
    }

    const requestId = ++autocompleteRequestRef.current;

    const timer = setTimeout(async () => {
      try {
        setSuggestionsLoading(true);
        setPlacesError("");

        await loadGoogleMaps();
        const { AutocompleteSuggestion, AutocompleteSessionToken } =
          await importLibrary("places");

        if (!autocompleteSessionRef.current) {
          autocompleteSessionRef.current = new AutocompleteSessionToken();
        }

        const { suggestions = [] } =
          await AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: query,
            sessionToken: autocompleteSessionRef.current,
            includedRegionCodes: ["in"],
            language: "en",
            region: "IN",
            // Bias results toward Ahilyanagar while still allowing other Indian addresses.
            locationBias: {
              circle: {
                center: { lat: 19.0948, lng: 74.748 },
                radius: 30000,
              },
            },
          });

        if (requestId !== autocompleteRequestRef.current) return;

        const predictions = suggestions
          .filter((item) => item.placePrediction)
          .map((item) => {
            const prediction = item.placePrediction;
            return {
              prediction,
              mainText:
                prediction.structuredFormat?.mainText?.text ||
                prediction.text?.toString() ||
                "",
              secondaryText:
                prediction.structuredFormat?.secondaryText?.text || "",
              fullText: prediction.text?.toString() || "",
            };
          });

        setAddressSuggestions(predictions);
        setShowAddressSuggestions(predictions.length > 0);
      } catch (error) {
        if (requestId !== autocompleteRequestRef.current) return;
        console.error("Google Places autocomplete error:", error);
        setAddressSuggestions([]);
        setShowAddressSuggestions(false);
        setPlacesError(
          "Unable to load address suggestions. Check Places API access.",
        );
      } finally {
        if (requestId === autocompleteRequestRef.current) {
          setSuggestionsLoading(false);
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [address]);

  // Close the suggestions when the user clicks outside the address control.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        addressWrapperRef.current &&
        !addressWrapperRef.current.contains(event.target)
      ) {
        setShowAddressSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Select a prediction and retrieve its formatted address and coordinates.
  const handleAddressSelect = async (item) => {
    try {
      setPlacesError("");
      setSuggestionsLoading(true);

      const place = item.prediction.toPlace();
      await place.fetchFields({
        fields: ["formattedAddress", "location", "displayName"],
      });

      const selectedAddress =
        place.formattedAddress || item.fullText || item.mainText;

      setAddress(selectedAddress);

      if (place.location) {
        setCoordinates({
          latitude: place.location.lat(),
          longitude: place.location.lng(),
        });
      } else {
        setCoordinates(null);
      }

      // Place Details completes the current autocomplete session.
      autocompleteSessionRef.current = null;
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
    } catch (error) {
      console.error("Google Place selection error:", error);
      setPlacesError(
        "Unable to retrieve the selected address. Please try again.",
      );
    } finally {
      setSuggestionsLoading(false);
    }
  };

  // Open Google Maps on demand and search the complaint address.
  const handleGeocode = async () => {
    if (!address.trim()) {
      setGeocodeError("Please enter an address.");
      return;
    }

    setMapVisible(true);
    setMapEverOpened(true);
    setMapLoading(true);
    setGeocodeError("");

    try {
      const [{ Map }, { Geocoder }] = await loadGoogleMaps();

      // Let React render the map container before creating the map.
      await new Promise((resolve) => requestAnimationFrame(resolve));

      if (!mapInstanceRef.current) {
        const initialPosition = coordinates
          ? { lat: coordinates.latitude, lng: coordinates.longitude }
          : { lat: 19.0948, lng: 74.748 };

        mapInstanceRef.current = new Map(mapElementRef.current, {
          center: initialPosition,
          zoom: 14,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });

        geocoderInstanceRef.current = new Geocoder();

        markerInstanceRef.current = new google.maps.Marker({
          map: mapInstanceRef.current,
          position: initialPosition,
          draggable: true,
          title: "Drag to select complaint location",
        });

        markerInstanceRef.current.addListener("dragend", (event) => {
          if (!event.latLng) return;
          setCoordinates({
            latitude: event.latLng.lat(),
            longitude: event.latLng.lng(),
          });
        });

        mapInstanceRef.current.addListener("click", (event) => {
          if (!event.latLng) return;
          markerInstanceRef.current.setPosition(event.latLng);
          setCoordinates({
            latitude: event.latLng.lat(),
            longitude: event.latLng.lng(),
          });
        });
      }

      const result = await geocoderInstanceRef.current.geocode({
        address: address.trim(),
        region: "IN",
      });

      if (!result.results?.length) {
        throw new Error(
          "Address not found. Drag the marker or click the map to select a location.",
        );
      }

      const location = result.results[0].geometry.location;
      mapInstanceRef.current.setCenter(location);
      mapInstanceRef.current.setZoom(17);
      markerInstanceRef.current.setPosition(location);

      setCoordinates({
        latitude: location.lat(),
        longitude: location.lng(),
      });
    } catch (error) {
      console.error("Google Maps location error:", error);
      setGeocodeError(
        error?.message ||
          "Unable to load Google Maps. Check your API key, billing, and enabled APIs.",
      );
    } finally {
      setMapLoading(false);
    }
  };

  // Clean up map listeners and marker when the component unmounts.
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current && window.google?.maps?.event) {
        window.google.maps.event.clearInstanceListeners(mapInstanceRef.current);
      }
      if (markerInstanceRef.current) {
        markerInstanceRef.current.setMap(null);
      }
    };
  }, []);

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
          { type: audioBlob.type },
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

    if (!description.trim()) {
      setErrorMessage("Please enter complaint description.");
      return;
    }

    if (!turnstileToken) {
      setErrorMessage("Please complete the security verification.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        citizen_name: citizenName.trim(),
        mobile_number: mobileNumber.trim(),
        address: address.trim().length > 0 ? address.trim() : null,
        description: description.trim(),
        latitude: coordinates?.latitude ?? null,
        longitude: coordinates?.longitude ?? null,
        location_mode: address ? "advanced" : null,
        has_voice_attachment: Boolean(audioFile),
        has_pending_media: Boolean(imageFile || audioFile),
        turnstile_token: turnstileToken,
      };

      console.log("payload :", payload);
      // return;
      const response = await createAIComplaint(payload);
      const result = getResponseData(response);

      const newComplaintId = result.complaint_id;

      if (!newComplaintId) {
        throw new Error("Complaint response did not contain a complaint ID.");
      }

      setComplaintId(newComplaintId);

      // Upload selected files after complaint creation.
      const attachments = [imageFile, audioFile].filter(Boolean);

      for (const file of attachments) {
        await uploadComplaintAttachment(newComplaintId, file);
      }

      // Fetch the latest status after uploads are complete.
      const statusResponse = await getAIComplaintStatus(newComplaintId);
      console.log("statusResponse :", statusResponse);
      const latestStatus = getResponseData(statusResponse);

      setComplaintStatus(latestStatus);
      setSearchComplaintId(newComplaintId);

      setSuccessMessage(
        `Complaint registered successfully. Complaint ID: ${newComplaintId}`,
      );

      setActiveScreen("status");
    } catch (error) {
      console.error("AI complaint submission error:", error);

      setErrorMessage(
        error?.response?.data?.message ||
          error.message ||
          "Unable to submit complaint.",
      );
    } finally {
      setSubmitting(false);
      setTurnstileToken("");
      turnstileRef.current?.reset();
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

      const response = await getAIComplaintStatus(searchComplaintId.trim());

      setComplaintStatus(getResponseData(response));
    } catch (error) {
      setStatusError(
        error?.response?.data?.message || "Unable to fetch complaint status.",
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
    setMapVisible(false);
    setImageFile(null);
    setAudioFile(null);
    setGeocodeError("");
    setPreviewError("");
    setErrorMessage("");
    setSuccessMessage("");

    //Clear cloud flare token
    setTurnstileToken("");
    turnstileRef.current?.reset();
  };

  // ---------- UI helpers ----------
  const renderStatus = (status) => {
    if (!status) return null;

    const rows = [
      { label: "Complaint ID", value: status.complaint_id || "-" },
      { label: "Status", value: status.status || "-" },
      { label: "Processing Status", value: status.processing_status || "-" },
      { label: "Priority", value: status.priority || "-" },
      { label: "Department", value: status.department || "-" },
      {
        label: "Category",
        value: `${status.parent_category || "-"}${
          status.sub_category ? ` / ${status.sub_category}` : ""
        }`,
      },
      { label: "Ward", value: status.ward || "-" },
      { label: "Assigned Officer", value: status.assigned_officer || "-" },
      {
        label: "Estimated Resolution",
        value:
          status.estimated_resolution_hours != null
            ? `${status.estimated_resolution_hours} hours`
            : "-",
      },
    ];

    return (
      <div className="cc-status-details">
        <h5 className="cc-section-title">
          {translate("Complaint Status Details")}
        </h5>
        <div className="row g-3">
          {rows.map((row) => (
            <div className="col-12 col-md-6" key={row.label}>
              <div className="cc-detail-label">{translate(row.label)}</div>
              <div className="cc-detail-value">{row.value}</div>
            </div>
          ))}

          <div className="col-12">
            <div className="cc-detail-label">
              {translate("Complaint Description")}
            </div>
            <div className="cc-desc-box">{status.description || "-"}</div>
          </div>

          {status.rejection_reason && (
            <div className="col-12">
              <div className="cc-detail-label">
                {translate("Rejection Reason")}
              </div>
              <div className="cc-error-text">{status.rejection_reason}</div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <div className="cc-wrapper">
          {/* ---------- Screen switch ---------- */}
          <div className="cc-tabs">
            <button
              type="button"
              className={`cc-tab ${activeScreen === "entry" ? "cc-tab-active" : ""}`}
              onClick={() => setActiveScreen("entry")}
            >
              {translate("Register Complaint")}
            </button>
            <button
              type="button"
              className={`cc-tab ${activeScreen === "status" ? "cc-tab-active" : ""}`}
              onClick={() => setActiveScreen("status")}
            >
              {translate("Complaint Status")}
            </button>
          </div>

          {/* ================= ENTRY SCREEN ================= */}
          {activeScreen === "entry" && (
            <>
              <div className="cc-page-head">
                <h3 className="cc-title">
                  {translate("Submit a Municipal Complaint")}
                </h3>
                <p className="cc-subtitle">
                  {translate(
                    "Describe your issue in one message — include where it is. We'll detect the ward locally and route your complaint.",
                  )}
                </p>
              </div>

              <div className="cc-card">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    {/* Name + Mobile */}
                    <div className="col-12 col-md-6">
                      <Label
                        className="label1"
                        text={
                          <>
                            <span>{translate("Your Name")}</span>
                            <span className="required"> *</span>
                          </>
                        }
                      />
                      <input
                        type="text"
                        className="form-control"
                        value={citizenName}
                        style={{ cursor: mobileNumber ? "not-allowed" : "" }}
                        disabled={true}
                        onChange={(e) => setCitizenName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <Label
                        className="label1"
                        text={
                          <>
                            <span>{translate("Mobile Number")}</span>
                            <span className="required"> *</span>
                          </>
                        }
                      />
                      <input
                        type="tel"
                        maxLength={10}
                        className="form-control"
                        value={mobileNumber}
                        style={{ cursor: mobileNumber ? "not-allowed" : "" }}
                        disabled={true}
                        onChange={(e) =>
                          setMobileNumber(e.target.value.replace(/\D/g, ""))
                        }
                        required
                      />
                    </div>

                    {/* Description */}
                    <div className="col-12">
                      <div className="cc-label-row">
                        <Label
                          className="label1"
                          text={
                            <>
                              <span>{translate("Describe the Issue")}</span>
                              <span className="required"> *</span>
                            </>
                          }
                        />
                        <span className="cc-counter">
                          {description.length} / 1000
                        </span>
                      </div>
                      <textarea
                        className="form-control"
                        style={{ height: "100px" }}
                        maxLength={1000}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={translate("Describe the issue...")}
                        required
                      />

                      <div className="mt-2">
                        {previewLoading && (
                          <small className="cc-info-text">
                            {translate("AI is detecting locality and ward...")}
                          </small>
                        )}

                        {previewError && (
                          <small className="cc-error-text">
                            {previewError}
                          </small>
                        )}

                        {locationPreview && (
                          <div className="cc-ai-box">
                            <strong>
                              {translate("AI Location Detection")}
                            </strong>
                            <div>
                              {translate("Locality")}:{" "}
                              {locationPreview.matched_locality || "-"}
                            </div>
                            <div>
                              {translate("Ward")}:{" "}
                              {locationPreview.ward_label ||
                                locationPreview.ward_no ||
                                "-"}
                            </div>
                            <div>
                              {translate("Confidence")}:{" "}
                              {locationPreview.confidence != null
                                ? `${(
                                    Number(locationPreview.confidence) * 100
                                  ).toFixed(0)}%`
                                : "-"}
                            </div>
                            {locationPreview.needs_manual_review && (
                              <div className="cc-error-text mt-1">
                                {translate(
                                  "Manual location review is required.",
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Precise location toggle */}
                    <div className="col-12">
                      <button
                        type="button"
                        className="cc-toggle-link"
                        onClick={() => setShowLocationPanel((prev) => !prev)}
                      >
                        {showLocationPanel ? "−" : "+"}{" "}
                        {translate(
                          "Add precise location (optional) — GPS, map, or coordinates",
                        )}
                      </button>

                      {/* Panel stays mounted (only hidden) so the Google map keeps its container */}
                      <div
                        className="cc-location-panel"
                        style={{
                          display: showLocationPanel ? "block" : "none",
                        }}
                      >
                        <h6 className="cc-panel-title">
                          {translate("Complaint Location")}
                        </h6>
                        <p className="cc-panel-sub">
                          {translate(
                            "Where is the problem? (Not your current location)",
                          )}
                        </p>

                        {/* Mode buttons */}
                        <div className="cc-mode-row">
                          <button
                            type="button"
                            className={`cc-mode-btn ${
                              locationMode === "address" ? "cc-mode-active" : ""
                            }`}
                            onClick={() => setLocationMode("address")}
                          >
                            {translate("Search Address")}
                          </button>
                          <button
                            type="button"
                            className={`cc-mode-btn ${
                              locationMode === "map" ? "cc-mode-active" : ""
                            }`}
                            onClick={() => setLocationMode("map")}
                          >
                            {translate("Click on Map")}
                          </button>
                        </div>
                        <button
                          type="button"
                          className={`cc-mode-btn cc-mode-full ${
                            locationMode === "gps" ? "cc-mode-active" : ""
                          }`}
                          onClick={() => setLocationMode("gps")}
                        >
                          {translate("Use my current location")}
                        </button>

                        {/* --- Mode: Search Address --- */}
                        <div
                          style={{
                            display:
                              locationMode === "address" ? "block" : "none",
                          }}
                        >
                          <div
                            className="cc-address-block"
                            ref={addressWrapperRef}
                          >
                            <div className="ai-address-autocomplete">
                              <input
                                type="text"
                                className="form-control"
                                value={address}
                                autoComplete="off"
                                onFocus={() => {
                                  if (
                                    address.trim().length >= 3 &&
                                    addressSuggestions.length
                                  ) {
                                    setShowAddressSuggestions(true);
                                  }
                                }}
                                onChange={(e) => {
                                  setAddress(e.target.value);
                                  setCoordinates(null);
                                  setGeocodeError("");
                                  setShowAddressSuggestions(true);
                                }}
                                placeholder={translate(
                                  "E.g. Near Hiranandani Estate, Kasarvadavali gaon, Behind temple",
                                )}
                              />

                              {suggestionsLoading && (
                                <div className="ai-address-loading">
                                  {translate("Searching addresses...")}
                                </div>
                              )}

                              {showAddressSuggestions &&
                                addressSuggestions.length > 0 && (
                                  <div className="ai-address-suggestions">
                                    {addressSuggestions.map((item, index) => (
                                      <button
                                        type="button"
                                        className="ai-address-suggestion"
                                        key={`${item.fullText}-${index}`}
                                        onClick={() =>
                                          handleAddressSelect(item)
                                        }
                                      >
                                        <span className="ai-suggestion-main">
                                          {item.mainText}
                                        </span>
                                        {item.secondaryText && (
                                          <span className="ai-suggestion-secondary">
                                            {item.secondaryText}
                                          </span>
                                        )}
                                      </button>
                                    ))}
                                    <div className="ai-google-attribution">
                                      <img
                                        src="https://maps.gstatic.com/mapfiles/api-3/images/powered-by-google-on-white3.png"
                                        alt="Powered by Google"
                                      />
                                    </div>
                                  </div>
                                )}
                            </div>

                            {placesError && (
                              <small className="cc-error-text d-block mt-1">
                                {placesError}
                              </small>
                            )}
                          </div>

                          <div className="cc-full-btn">
                            <SaveButton
                              type="button"
                              text={
                                mapLoading
                                  ? translate("Finding...")
                                  : translate("Search Address")
                              }
                              style={{ width: "100%" }}
                              onClick={handleGeocode}
                              disabled={mapLoading}
                            />
                          </div>

                          <p className="cc-helper">
                            {translate(
                              "Start typing for address suggestions, or press Search to geocode as-is.",
                            )}
                          </p>
                        </div>

                        {/* --- Mode: Click on Map (UI only for now) --- */}
                        {locationMode === "map" && (
                          <p className="cc-helper cc-mode-note">
                            {translate(
                              "Click on the map to drop a pin on the problem location.",
                            )}
                          </p>
                        )}

                        {/* --- Mode: Current location (UI only for now) --- */}
                        {locationMode === "gps" && (
                          <p className="cc-helper cc-mode-note">
                            {translate(
                              "We will use your device GPS to detect your current location.",
                            )}
                          </p>
                        )}

                        {geocodeError && (
                          <div className="cc-warning-box">{geocodeError}</div>
                        )}

                        {/* Google map (same refs / logic as before) */}
                        {mapEverOpened && (
                          <div
                            className="ai-map-panel"
                            style={{ display: mapVisible ? "block" : "none" }}
                          >
                            <div className="cc-map-header">
                              <div>
                                <strong>
                                  {translate("Select Complaint Location")}
                                </strong>
                                <p className="cc-helper mb-0">
                                  {translate(
                                    "Drag the marker or click on the map to select the exact location.",
                                  )}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="cc-link-btn"
                                onClick={() => setMapVisible(false)}
                              >
                                {translate("Close Map")}
                              </button>
                            </div>

                            {mapLoading && (
                              <div className="cc-info-text mb-2">
                                {translate(
                                  "Loading map / searching address...",
                                )}
                              </div>
                            )}

                            <div
                              ref={mapElementRef}
                              className="ai-google-map"
                            />

                            {coordinates && (
                              <div className="ai-map-coordinates">
                                <span>
                                  <strong>{translate("Latitude")}:</strong>{" "}
                                  {coordinates.latitude.toFixed(6)}
                                </span>
                                <span>
                                  <strong>{translate("Longitude")}:</strong>{" "}
                                  {coordinates.longitude.toFixed(6)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Voice note */}
                    <div className="col-12 col-md-6">
                      <Label
                        className="label1"
                        text={<span>{translate("Voice Note")}</span>}
                      />
                      <div className="cc-voice-card">
                        <span className="cc-voice-icon">
                          <MicIcon />
                        </span>
                        <div className="cc-voice-text">
                          <div className="cc-voice-title">
                            {isRecording
                              ? translate("Recording...")
                              : translate("Tap to record")}
                          </div>
                          <div className="cc-voice-meta">
                            {audioFile
                              ? audioFile.name
                              : translate("No recording")}
                          </div>
                        </div>
                        {!isRecording ? (
                          <SaveButton
                            type="button"
                            text={translate("Start")}
                            style={{ width: "90px" }}
                            onClick={startRecording}
                          />
                        ) : (
                          <SaveButton
                            type="button"
                            text={translate("Stop")}
                            style={{ width: "90px" }}
                            onClick={stopRecording}
                          />
                        )}
                      </div>
                      {audioFile && (
                        <button
                          type="button"
                          className="cc-link-btn cc-remove"
                          onClick={() => setAudioFile(null)}
                        >
                          {translate("Remove Audio")}
                        </button>
                      )}
                      <p className="cc-helper">
                        {translate(
                          "Can't type in English? Record your complaint in Hindi, Marathi, or Urdu — it will be transcribed automatically.",
                        )}
                      </p>
                    </div>

                    {/* Photo evidence */}
                    <div className="col-12 col-md-6">
                      <Label
                        className="label1"
                        text={
                          <span>{translate("Photo Evidence (Optional)")}</span>
                        }
                      />
                      <div className="cc-dropzone">
                        <input
                          type="file"
                          className="cc-dropzone-input"
                          accept="image/*"
                          onChange={handleImageChange}
                        />
                        <span className="cc-dropzone-icon">
                          <UploadIcon />
                        </span>
                        <div className="cc-dropzone-text">
                          <strong>{translate("Click to upload")}</strong>{" "}
                          {translate("or drag and drop")}
                        </div>
                        <div className="cc-dropzone-hint">
                          {translate("PNG, JPG up to 5MB")}
                        </div>
                      </div>
                      {imageFile && (
                        <div className="cc-selected-file">
                          <span>{imageFile.name}</span>
                          <button
                            type="button"
                            className="cc-link-btn"
                            onClick={() => setImageFile(null)}
                          >
                            {translate("Remove")}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <hr className="cc-divider" />
                    </div>

                    <div className="col-12 cc-security">
                      <div className="cc-security-title">
                        {translate("Security Verification")}
                      </div>
                      <div className="d-flex justify-content-center">
                        <TurnstileCaptcha
                          ref={turnstileRef}
                          onVerify={(token) => setTurnstileToken(token)}
                          onExpire={() => setTurnstileToken("")}
                          onError={(code) => {
                            console.error("Turnstile error code:", code);
                            setTurnstileToken("");
                          }}
                        />
                      </div>
                    </div>

                    {errorMessage && (
                      <div className="col-12">
                        <div className="cc-alert cc-alert-error">
                          {errorMessage}
                        </div>
                      </div>
                    )}

                    {successMessage && (
                      <div className="col-12">
                        <div className="cc-alert cc-alert-success">
                          {successMessage}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="col-12 cc-actions">
                      <div className="cc-actions-main">
                        <SaveButton
                          type="submit"
                          text={
                            submitting
                              ? translate("Submitting Complaint...")
                              : translate("Submit Complaint")
                          }
                          style={{ width: "100%" }}
                          disabled={
                            submitting || isRecording || !turnstileToken
                          }
                        />
                      </div>
                      <SaveButton
                        type="button"
                        text={translate("Reset")}
                        style={{ width: "110px" }}
                        onClick={resetForm}
                        disabled={submitting}
                      />
                    </div>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* ================= STATUS SCREEN ================= */}
          {activeScreen === "status" && (
            <>
              <div className="cc-page-head">
                <h3 className="cc-title">
                  {translate("Check Complaint Status")}
                </h3>
                <p className="cc-subtitle">
                  {translate("Enter your Complaint ID to track its progress.")}
                </p>
              </div>

              <div className="cc-card">
                <form onSubmit={handleStatusSearch}>
                  <div className="row g-3 align-items-end">
                    <div className="col-12 col-md-8">
                      <Label
                        className="label1"
                        text={<span>{translate("Complaint ID")} :</span>}
                      />
                      <input
                        type="text"
                        className="form-control"
                        placeholder={translate("Enter Complaint ID")}
                        value={searchComplaintId}
                        onChange={(e) => setSearchComplaintId(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <SaveButton
                        type="submit"
                        text={
                          statusLoading
                            ? translate("Searching...")
                            : translate("Search Status")
                        }
                        style={{ width: "100%" }}
                        disabled={statusLoading}
                      />
                    </div>
                  </div>
                </form>

                {statusError && (
                  <div className="cc-alert cc-alert-error mt-3">
                    {statusError}
                  </div>
                )}

                {renderStatus(complaintStatus)}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FrmAIComplaintEntry;

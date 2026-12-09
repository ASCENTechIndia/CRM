
import React, { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import { useAuth } from "../../../../Context/AuthContext";

import {
  previewComplaintLocation,
  createAIComplaint,
  uploadComplaintAttachment,
  getAIComplaintStatus,
} from "../../../../../aiComplaintApi";
import "./FrmAIComplaintEntry.css";

const getResponseData = (response) => response?.data?.data || response?.data || {};

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
let googleMapsLoaderPromise;

const loadGoogleMaps = async () => {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error("Google Maps API key is missing. Configure VITE_GOOGLE_MAPS_API_KEY.");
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
                center: { lat: 19.0948, lng: 74.7480 },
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
        setPlacesError("Unable to load address suggestions. Check Places API access.");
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
      setPlacesError("Unable to retrieve the selected address. Please try again.");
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
          : { lat: 19.0948, lng: 74.7480 };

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
        throw new Error("Address not found. Drag the marker or click the map to select a location.");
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
        "Unable to load Google Maps. Check your API key, billing, and enabled APIs."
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
    setMapVisible(false);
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

                <div className="col-md-9" ref={addressWrapperRef}>
                  <label className="form-label">
                    Complaint Address{" "}
                    <span className="text-danger">*</span>
                  </label>

                  <div className="ai-address-autocomplete">
                    <input
                      type="text"
                      className="form-control"
                      value={address}
                      autoComplete="off"
                      onFocus={() => {
                        if (address.trim().length >= 3 && addressSuggestions.length) {
                          setShowAddressSuggestions(true);
                        }
                      }}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        setCoordinates(null);
                        setGeocodeError("");
                        setShowAddressSuggestions(true);
                      }}
                      placeholder="Search area, street, landmark or address"
                      required
                    />

                    {suggestionsLoading && (
                      <div className="ai-address-loading">Searching addresses...</div>
                    )}

                    {showAddressSuggestions && addressSuggestions.length > 0 && (
                      <div className="ai-address-suggestions">
                        {addressSuggestions.map((item, index) => (
                          <button
                            type="button"
                            className="ai-address-suggestion"
                            key={`${item.fullText}-${index}`}
                            onClick={() => handleAddressSelect(item)}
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
                    <small className="text-danger d-block mt-1">{placesError}</small>
                  )}
                </div>

                <div className="col-md-3 d-flex align-items-end">
                  <button
                    type="button"
                    className="btn btn-outline-primary w-100 ai-location-btn"
                    onClick={handleGeocode}
                    disabled={mapLoading}
                  >
                    {mapLoading ? "Finding..." : "Find Location"}
                  </button>
                </div>

                {geocodeError && (
                  <div className="col-12">
                    <div className="alert alert-warning mb-0">
                      {geocodeError}
                    </div>
                  </div>
                )}

                {mapEverOpened && (
                  <div
                    className="col-12"
                    style={{ display: mapVisible ? "block" : "none" }}
                  >
                    <div className="ai-map-panel">
                      <div className="ai-map-header">
                        <div>
                          <strong>Select Complaint Location</strong>
                          <p className="text-muted small mb-0">
                            Drag the marker or click on the map to select the exact location.
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => setMapVisible(false)}
                        >
                          Close Map
                        </button>
                      </div>

                      {mapLoading && (
                        <div className="text-primary small mb-2">
                          Loading map / searching address...
                        </div>
                      )}

                      <div ref={mapElementRef} className="ai-google-map" />

                      {coordinates && (
                        <div className="ai-map-coordinates mt-3">
                          <span>
                            <strong>Latitude:</strong> {coordinates.latitude.toFixed(6)}
                          </span>
                          <span>
                            <strong>Longitude:</strong> {coordinates.longitude.toFixed(6)}
                          </span>
                        </div>
                      )}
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

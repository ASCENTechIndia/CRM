import axios from "axios";

const aiComplaintApi = axios.create({
  baseURL: import.meta.env.VITE_AI_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Read the latest token and municipality for every request.
aiComplaintApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("aiToken");

  let municipality = import.meta.env.VITE_AI_CLIENT_SLUG || "ahilyanagar";

  try {
    const citizen = JSON.parse(localStorage.getItem("aiCitizen") || "null");

    const officer = JSON.parse(localStorage.getItem("aiOfficer") || "null");

    const corporator = JSON.parse(
      localStorage.getItem("aiCorporator") || "null",
    );

    municipality =
      corporator?.municipality ||
      officer?.municipality ||
      citizen?.municipality ||
      municipality;
  } catch (error) {
    console.error("Unable to read AI user profile:", error);
  }

  config.headers = config.headers || {};

  // Dynamic municipality
  config.headers["x-client-slug"] = municipality;

  // Dynamic AI token
  if (config.skipAIAuth) {
    delete config.headers.Authorization;
  } else if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  // IMPORTANT: Remove JSON Content-Type for FormData requests.
  if (config.data instanceof FormData) {
    if (typeof config.headers.delete === "function") {
      config.headers.delete("Content-Type");
    } else {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }
  }

  return config;
});

// Citizen Login
export const citizenLogin = (payload) =>
  aiComplaintApi.post("/auth/citizen/login", payload, {
    skipAIAuth: true,
  });

// Officer Login
export const officerLogin = (payload) =>
  aiComplaintApi.post("/auth/login", payload, {
    skipAIAuth: true,
  });

// Preview Complaint Location
export const previewComplaintLocation = (description) =>
  aiComplaintApi.post("/complaints/preview-location", {
    description,
  });

// Geocode Complaint Address
export const geocodeComplaintAddress = (address) =>
  aiComplaintApi.post("/complaints/geocode", null, {
    params: {
      address,
      language: "en",
    },
  });

// Create Complaint
export const createAIComplaint = (payload) =>
  aiComplaintApi.post("/complaints", payload);

// Upload Complaint Attachment
export const uploadComplaintAttachment = (complaintId, file) => {
  const formData = new FormData();

  formData.append("file", file, file.name);

  console.log("Uploading attachment:", {
    complaintId,
    fileName: file.name,
    fileType: file.type,
    fileSize: file.size,
    isFile: file instanceof File,
  });

  return aiComplaintApi.post(
    `/complaints/${encodeURIComponent(complaintId)}/attachments`,
    formData,
  );
};

// Get Complaint Status
export const getAIComplaintStatus = (complaintId) =>
  aiComplaintApi.get(`/complaints/${encodeURIComponent(complaintId)}/status`);

export const getCitizenComplaintAiData = () =>
  aiComplaintApi.get("/citizen/dashboard");

// Get citizen complaint status
export const getCitizenAIComplaintStatus = (complaintId) =>
  aiComplaintApi.get(
    `/citizen/complaints/${encodeURIComponent(complaintId)}/status`,
  );

export const getComplaintStatusAi = (complaintId) =>
  aiComplaintApi.get(`/complaints/${encodeURIComponent(complaintId)}/status`);

// Get citizen complaint attachments
export const getCitizenAIComplaintAttachments = (complaintId) =>
  aiComplaintApi.get(
    `/citizen/complaints/${encodeURIComponent(complaintId)}/attachments`,
  );

export const getComplaintsFilters = () =>
  aiComplaintApi.get(`/complaints/filters`);

export const getComplaintsQueueList = (filters = {}) => {
  const params = {
    limit: filters.limit ?? 20,
    offset: filters.offset ?? 0,
  };

  if (filters.ward) params.ward = filters.ward;
  if (filters.department) params.department = filters.department;
  if (filters.priority) params.priority = filters.priority;
  if (filters.status) params.status = filters.status;

  return aiComplaintApi.get("/complaints", { params });
};

export const getMyComplaintsList = (filters = {}, params = {}) => {
  params.limit = 10;
  if (filters.status) params.status = filters.status;

  return aiComplaintApi.get("/citizen/complaints", { params });
};

export const getOverviewDashboardData = (filters = {}) => {
  let params = {};
  if (filters.days) params.days = filters.days;

  return aiComplaintApi.get("/dashboard/stats", { params });
};

// Complaint Details
export const getComplaintDetails = (complaintId) => {
  return aiComplaintApi.get(`/complaints/${complaintId}/status`);
};

// Complaint Tracking
export const getComplaintTracking = (complaintId) => {
  return aiComplaintApi.get(`/complaints/${complaintId}/tracking`);
};

// Officers List
export const getOfficersList = () => {
  return aiComplaintApi.get("/officers");
};

// Similar / Duplicate Complaints
export const getComplaintDuplicates = (complaintId) => {
  return aiComplaintApi.get(`/complaints/${complaintId}/duplicates`);
};

// Complaint Attachments
export const getComplaintAttachments = (complaintId) => {
  return aiComplaintApi.get(`/complaints/${complaintId}/attachments`);
};

export const getDashboardStats = () => {
  return aiComplaintApi.get("/dashboard/stats");
};

export const searchComplaints = (payload) => {
  return aiComplaintApi.post("/search", payload);
};

export const assignComplaintOfficer = (complaintId, payload) =>
  aiComplaintApi.patch(
    `/complaints/${encodeURIComponent(complaintId)}/assign`,
    payload,
  );

export const overrideComplaintAI = (complaintId, payload) =>
  aiComplaintApi.patch(
    `/complaints/${encodeURIComponent(complaintId)}/override`,
    payload,
  );

export const updateComplaintStatus = (complaintId, payload) =>
  aiComplaintApi.patch(
    `/complaints/${encodeURIComponent(complaintId)}/status`,
    payload,
  );

export const getSemanticSearchData = (payload) => {
  return aiComplaintApi.post(`/search/stream`, payload);
};

export const getCorporatorOverviewData = () =>
  aiComplaintApi.get(`/corporator/overview`);

// Corporator Login
export const corporatorLogin = (payload) =>
  aiComplaintApi.post("/auth/login", payload, {
    skipAIAuth: true,
  });

export const getCorporatorStatusDetails = (complaintId) =>
  aiComplaintApi.get(`/complaints/${complaintId}/status`);

export const getCorporatorTracking = (complaintId) =>
  aiComplaintApi.get(`/complaints/${complaintId}/tracking`);

export const getCorporatorDuplicate = (complaintId) =>
  aiComplaintApi.get(`/complaints/${complaintId}/duplicates`);

export const getCorporatorAttachments = (complaintId) =>
  aiComplaintApi.get(`/complaints/${complaintId}/attachments`);

export const getCorporatorComplaintList = (filter = {}) => {
  const params = { limit: 25, offset: 0 };

  if (filter.status === "Overdue") {
    params.overdue = true;
    params.sort = "oldest";
  } else if (filter.status === "Critical") {
    params.priority = "Critical";
  } else if (filter.status === "Resolved") {
    params.status = "Resolved";
  }

  if (filter.search) params.q = filter.search;

  return aiComplaintApi.get("/complaints", { params });
};

export const getVoiceSearchData = (formData) =>
  aiComplaintApi.post("/search/voice", formData);

export default aiComplaintApi;

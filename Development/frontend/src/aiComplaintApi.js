
import axios from "axios";

const aiComplaintApi = axios.create({
  baseURL: import.meta.env.VITE_AI_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "x-client-slug": import.meta.env.VITE_AI_CLIENT_SLUG || "ahilyanagar",
  },
});

// Read the latest AI token for every request.
aiComplaintApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("aiToken");

  if (token) {
    config.headers.Authorization = `Bearer ${import.meta.env.VITE_AI_TOKEN}`;
  }

  return config;
});

export const previewComplaintLocation = (description) =>
  aiComplaintApi.post("/complaints/preview-location", {
    description,
  });

export const geocodeComplaintAddress = (address) =>
  aiComplaintApi.post("/complaints/geocode", null, {
    params: {
      address,
      language: "en",
    },
  });

export const createAIComplaint = (payload) =>
  aiComplaintApi.post("/complaints", payload);

export const uploadComplaintAttachment = (complaintId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  return aiComplaintApi.post(
    `/complaints/${encodeURIComponent(complaintId)}/attachments`,
    formData
  );
};

export const getAIComplaintStatus = (complaintId) =>
  aiComplaintApi.get(
    `/complaints/${encodeURIComponent(complaintId)}/status`
  );

export default aiComplaintApi;

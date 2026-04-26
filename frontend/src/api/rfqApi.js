import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:5001/api",
});

export const getRFQs = async () => {
  const response = await api.get("/rfqs");
  return response.data;
};

export const getRFQDetails = async (id) => {
  const response = await api.get(`/rfqs/${id}`);
  return response.data;
};

export const createRFQ = async (payload) => {
  const response = await api.post("/rfqs", payload);
  return response.data;
};

export const submitBid = async (rfqId, payload) => {
  const response = await api.post(`/rfqs/${rfqId}/bids`, payload);
  return response.data;
};

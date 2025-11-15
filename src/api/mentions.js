import axios from "axios";

const API = "http://localhost:5000/api";

// Reusable axios instance
const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
});

// ----------------------------
// Mentions CRUD + Operations
// ----------------------------

// Get all mentions
export const fetchMentions = () =>
  api.get("/mentions").then((res) => res.data);

// Generate mentions
export const generateMentions = (count, brand, keywords = []) =>
  api
    .post("/mentions/generate", { count, brand, keywords })
    .then((res) => res.data);

// Analyze neutral mentions
export const analyzeMentions = () =>
  api
    .post("/mentions/analyze", { onlyNeutral: true, limit: 30 })
    .then((res) => res.data);

// Test single sentiment
export const testAI = (text) =>
  api.post("/mentions/test/sentiment", { text }).then((res) => res.data);

// ----------------------------
// Insights (Sentiment, Topic, Spike)
// ----------------------------

// Sentiment insights
export const getSentimentInsights = () =>
  api.get("/insights/sentiment").then((res) => res.data);

// Topic insights
export const getTopicInsights = () =>
  api.get("/insights/topics").then((res) => res.data);

// Spike timeline insights
export const getSpikeInsights = () =>
  api.get("/insights/spikes").then((res) => res.data);

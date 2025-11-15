// src/pages/MentionsPage.jsx
import React, { useEffect, useState, useRef, useMemo } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import debounce from "lodash.debounce";
import { io as ioClient } from "socket.io-client";
import { Bar, Line } from "react-chartjs-2";
import toast from "react-hot-toast";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

const API = import.meta.env.VITE_API_BASE || "https://brand-tracker-backend-8gpi.onrender.com/api";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function MentionsPage() {
  const [brand, setBrand] = useState("");
  const [count, setCount] = useState(30);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);

  const [insights, setInsights] = useState(null);
  const [mentions, setMentions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ processed: 0, total: 0 });

  const feedRef = useRef();
  const socketRef = useRef(null);

  // ------------------------------------------------------------
  // SOCKET.IO REAL-TIME EVENTS
  // ------------------------------------------------------------
  useEffect(() => {
    const s = ioClient(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = s;

    s.on("connect", () => console.log("Socket connected:", s.id));
    s.on("disconnect", () => console.log("Socket disconnected"));

    // New mention created
    s.on("mention:created", ({ mention }) => {
      toast(`New mention detected for ${mention.brand}`, { icon: "💬" });

      setMentions((prev) => {
        if (!mention) return prev;
        if (prev.some((p) => p._id === mention._id)) return prev;
        return [mention, ...prev].slice(0, 500);
      });
    });

    // Mention analyzed (sentiment/topic updated)
    s.on("mention:updated", ({ mention }) => {
      setMentions((prev) =>
        prev.map((m) => (m._id === mention._id ? mention : m))
      );
    });

    // Progress update & loading toast
    s.on("brand:progress", (data) => {
      toast.loading(
        `Analyzing ${data.brand}… ${data.processed}/${data.total}`,
        { id: "progress" }
      );
      setProgress(data);
    });

    // Final result
    s.on("brand:done", (payload) => {
      toast.dismiss("progress");

      if (payload.spikeInfo?.spike) {
        toast.error(
          `⚠️ Spike detected! Mentions jumped to ${payload.spikeInfo.last} (avg: ${payload.spikeInfo.avgPrev})`,
          { duration: 4000 }
        );
      } else {
        toast.success("Analysis complete! 🎉");
      }

      setInsights(payload);
      setProgress({ processed: 0, total: 0 });
    });

    return () => s.disconnect();
  }, []);

  // Auto-scroll new mentions
  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }, [mentions]);

  // ------------------------------------------------------------
  // Debounced AI suggestions
  // ------------------------------------------------------------
  const fetchSuggest = useMemo(
    () =>
      debounce(async (q) => {
        if (!q || q.trim().length < 1) {
          setSuggestions([]);
          return;
        }
        try {
          const res = await axios.post(
            `${API}/brands/suggest`,
            { q, count: 6 },
            { timeout: 10000 }
          );
          setSuggestions(res.data.suggestions || []);
          setShowSuggest(true);
        } catch {
          setSuggestions([]);
        }
      }, 350),
    []
  );

  const onBrandChange = (value) => {
    setBrand(value);
    fetchSuggest(value);
  };

  const pickSuggestion = (s) => {
    setBrand(s);
    setShowSuggest(false);
    fetchSuggest.cancel && fetchSuggest.cancel();
  };

  // ------------------------------------------------------------
  // Start search & analysis
  // ------------------------------------------------------------
  const handleSearch = async (e) => {
    e?.preventDefault?.();
    if (!brand.trim()) return alert("Enter brand");

    setLoading(true);
    setInsights(null);
    setMentions([]);
    setProgress({ processed: 0, total: 0 });

    try {
      const res = await axios.post(
        `${API}/brands/analyze`,
        { brand: brand.trim(), count: Number(count) },
        { timeout: 120000 }
      );

      if (res?.data) setInsights(res.data);

      const fetched = await axios.get(`${API}/mentions`, {
        params: { brand: brand.trim(), limit: 500 },
      });

      setMentions(fetched.data || []);
      setShowSuggest(false);
    } catch (err) {
      alert("Analysis failed. Check backend or API key.");
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------------------
  // Chart calculations
  // ------------------------------------------------------------

  const sentimentCounts =
    insights?.sentimentCounts ||
    mentions.reduce(
      (acc, m) => {
        acc[m.sentiment] = (acc[m.sentiment] || 0) + 1;
        return acc;
      },
      { positive: 0, neutral: 0, negative: 0 }
    );

  const topicCounts =
    insights?.topTopics?.reduce((acc, t) => {
      acc[t.topic] = t.count;
      return acc;
    }, {}) ||
    mentions.reduce((acc, m) => {
      acc[m.topic] = (acc[m.topic] || 0) + 1;
      return acc;
    }, {});

  const timeline =
    insights?.timeline ||
    (() => {
      const buckets = {};
      mentions.slice(0, 200).forEach((m) => {
        const t = new Date(m.createdAt);
        const key = `${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`;
        buckets[key] = (buckets[key] || 0) + 1;
      });
      return Object.keys(buckets)
        .sort()
        .map((k) => ({ bucket: k, count: buckets[k] }));
    })();

  const totalMentions = Object.values(sentimentCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-8">

      {/* ================================================================= */}
      {/* HEADER + SEARCH */}
      {/* ================================================================= */}
      <Card className="relative overflow-hidden p-10 rounded-2xl shadow-lg border backdrop-blur-xl bg-white/60 dark:bg-gray-900/40">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.25 }}
          className="absolute inset-0 bg-gradient-to-r from-green-200 via-green-100 to-teal-200 blur-2xl"
        />

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white">
              Track Brand Mentions Instantly
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-3 text-lg">
              AI-powered search • Real-time insights • Spike detection • Multi-platform visibility
            </p>
          </motion.div>

          {/* --- Search form --- */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center"
          >
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="md:col-span-6 text-green-600 text-md"
              >
                🤖 AI is analyzing data in real time…
              </motion.div>
            )}

            {/* Brand Input */}
            <div className="relative md:col-span-3">
              <span className="absolute left-3 top-3 text-gray-400 text-xl">🔍</span>

              <input
                value={brand}
                onChange={(e) => onBrandChange(e.target.value)}
                onFocus={() => brand && setShowSuggest(true)}
                className="w-full pl-10 p-3 border rounded-xl shadow-md focus:ring-4 focus:ring-green-300"
                placeholder="Search any brand… Nike, Apple, Adidas, etc."
              />

              {/* Suggestions */}
              {showSuggest && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute left-0 right-0 mt-2 bg-white border rounded-xl shadow-xl z-50 overflow-hidden"
                >
                  {suggestions.map((s, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ backgroundColor: "#f5f5f5" }}
                      onClick={() => pickSuggestion(s)}
                      className="px-4 py-3 cursor-pointer text-sm text-gray-700"
                    >
                      {s}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Count */}
            <input
              type="number"
              min={5}
              max={200}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="p-3 border rounded-xl shadow-md focus:ring-4 focus:ring-green-300"
            />

            {/* Search */}
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-3 rounded-xl text-white font-bold shadow-xl bg-gradient-to-r from-green-500 to-emerald-600"
            >
              {loading ? "Searching..." : "Search & Analyze"}
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={() => {
                setBrand("");
                setMentions([]);
                setInsights(null);
                setShowSuggest(false);
              }}
              className="px-4 py-3 rounded-xl bg-white border font-semibold shadow-md"
            >
              Reset
            </button>
          </motion.form>
        </div>
      </Card>

      {/* ================================================================= */}
      {/* PROGRESS BAR */}
      {/* ================================================================= */}
      {progress.total > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 bg-blue-100 border border-blue-300 rounded-xl text-blue-700"
        >
          Tracking <strong>{brand}</strong>: {progress.processed} / {progress.total}

          <div className="mt-3 w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="h-3 bg-gradient-to-r from-green-500 to-emerald-500"
              style={{ width: `${((progress.processed / progress.total) * 100).toFixed(1)}%` }}
            />
          </div>
        </motion.div>
      )}

      {/* ================================================================= */}
      {/* STATS */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-4">
          <CardHeader>
            <CardTitle>Total mentions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{totalMentions}</div>
          </CardContent>
        </Card>

        <Card className="p-4">
          <CardHeader>
            <CardTitle>Positive</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-green-600">{sentimentCounts.positive}</div>
          </CardContent>
        </Card>

        <Card className="p-4">
          <CardHeader>
            <CardTitle>Negative</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-red-600">{sentimentCounts.negative}</div>
          </CardContent>
        </Card>
      </div>

      {/* ================================================================= */}
      {/* RECENT FEED */}
      {/* ================================================================= */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Mentions</CardTitle>
        </CardHeader>
        <CardContent>
          <div ref={feedRef} className="max-h-80 overflow-y-auto space-y-3">
            {mentions.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-400">No mentions yet. Search a brand above.</div>
            )}

            {mentions.map((m) => (
              <motion.div
                key={m._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-white border rounded-lg flex justify-between items-start gap-4 shadow-sm"
              >
                <div>
                  <div className="text-sm text-gray-500">
                    {m.brand} • {new Date(m.createdAt).toLocaleString()}
                  </div>
                  <div className="mt-1 text-md font-medium">{m.content}</div>
                  <div className="mt-2 text-xs text-gray-400">{m.source || "Unknown"}</div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`px-3 py-1 rounded text-white text-sm ${
                      m.sentiment === "positive"
                        ? "bg-green-500"
                        : m.sentiment === "negative"
                        ? "bg-red-500"
                        : "bg-yellow-500"
                    }`}
                  >
                    {m.sentiment}
                  </span>
                  <span className="text-xs px-2 py-1 rounded bg-gray-100">{m.topic}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      <p className="text-sm text-gray-500">
        <strong>How it works: </strong> This BrandTracker works on  AI generates realistic mentions, classifies them, saves to DB, and streams updates live.
      </p>
    </div>
  );
}

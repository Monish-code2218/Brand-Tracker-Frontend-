// src/pages/BrandsPage.jsx
import React, { useState } from "react";
import axios from "axios";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { Bar, Line } from "react-chartjs-2";
const API = "https://brand-tracker-backend-8gpi.onrender.com/api";

export default function BrandsPage() {
  const [brand, setBrand] = useState("Nike");
  const [count, setCount] = useState(30);
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/brands/analyze`, { brand, count });
      setInsights(res.data);
    } catch (e) {
      console.error(e);
      alert("Analyze failed — check backend logs.");
    } finally {
      setLoading(false);
    }
  };

  const sentimentChart = insights ? {
    labels: Object.keys(insights.sentimentCounts || {}),
    datasets: [{ label: "Mentions", data: Object.values(insights.sentimentCounts || {}), backgroundColor: ["#16a34a","#facc15","#ef4444"] }]
  } : null;

  const topicsChart = insights ? {
    labels: (insights.topTopics || []).map(t=>t.topic),
    datasets: [{ label: "Topics", data: (insights.topTopics || []).map(t=>t.count), backgroundColor: "#60a5fa" }]
  } : null;

  const timelineChart = insights ? {
    labels: (insights.timeline || []).map(t=>t.bucket),
    datasets: [{ label: "Mentions over time", data: (insights.timeline || []).map(t=>t.count), borderColor: "#3b82f6", tension: 0.3 }]
  } : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>AI + DB Brand Analyzer</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-3 items-center">
            <input value={brand} onChange={e=>setBrand(e.target.value)} className="p-2 border rounded" />
            <input type="number" value={count} onChange={e=>setCount(e.target.value)} className="p-2 border rounded w-28" />
            <button onClick={handleAnalyze} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
              {loading ? "Analyzing..." : "Generate & Analyze"}
            </button>
          </div>
        </CardContent>
      </Card>

      {insights && (
        <>
          <Card>
            <CardHeader><CardTitle>Sentiment</CardTitle></CardHeader>
            <CardContent>{sentimentChart && <Bar data={sentimentChart} />}</CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Top Topics</CardTitle></CardHeader>
            <CardContent>{topicsChart && <Bar data={topicsChart} />}</CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Timeline & Spike</CardTitle></CardHeader>
            <CardContent>
              {timelineChart && <Line data={timelineChart} />}
              <div className="mt-3">
                <b>Spike:</b> {insights.spikeInfo?.spike ? "YES" : "NO"} • intensity: {insights.spikeInfo?.intensity} • lastCount: {insights.spikeInfo?.lastCount} • avgPrev: {Math.round(insights.spikeInfo?.avgPrev || 0)}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

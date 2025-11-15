import React, { useEffect, useState, useRef } from "react";
import { fetchMentions } from "../api/mentions";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { motion } from "framer-motion";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

// Register ChartJS components
ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

const Dashboard = () => {
  const [mentions, setMentions] = useState([]);
  const [history, setHistory] = useState([]);
  const feedRef = useRef();

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // auto-refresh

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const data = await fetchMentions();
      setMentions(data);

      // Keep last 30 data points only
      setHistory((prev) => {
        const updated = [...prev, data.length];
        return updated.slice(-30);
      });
    } catch (err) {
      console.error("Error loading mentions:", err);
    }
  };

  // Calculate sentiment counts
  const sentimentCounts = mentions.reduce(
    (acc, m) => {
      if (acc[m.sentiment] !== undefined) acc[m.sentiment]++;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );

  // Bar graph data
  const barData = {
    labels: ["Positive", "Neutral", "Negative"],
    datasets: [
      {
        label: "Mentions",
        data: [
          sentimentCounts.positive,
          sentimentCounts.neutral,
          sentimentCounts.negative,
        ],
        backgroundColor: ["#22c55e", "#facc15", "#ef4444"],
        borderRadius: 6,
      },
    ],
  };

  // Spike detection chart
  const spikeData = {
    labels: history.map((_, i) => `T${i + 1}`),
    datasets: [
      {
        data: history,
        borderColor: "#22c55e",
        backgroundColor: "rgba(34,197,94,0.2)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  return (
    <div className="p-8">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-bold mb-8 text-center"
      >
        Real-Time Brand Mentions Dashboard
      </motion.h1>

      {/* Sentiment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {["positive", "neutral", "negative"].map((s) => (
          <motion.div
            key={s}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="shadow-sm border p-6 flex flex-col items-center rounded-2xl">
              <CardTitle className="text-xl capitalize">{s}</CardTitle>
              <p className="text-4xl font-bold mt-2">
                {sentimentCounts[s]}
              </p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Bar Chart */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card className="shadow-sm mb-10 rounded-2xl">
          <CardHeader>
            <CardTitle>Sentiment Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar data={barData} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Spike Line Graph */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card className="shadow-sm mb-10 rounded-2xl">
          <CardHeader>
            <CardTitle>Spike Detection</CardTitle>
          </CardHeader>
          <CardContent>
            <Line data={spikeData} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Mentions Feed */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card className="shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle>Latest Mentions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul
              ref={feedRef}
              className="max-h-64 overflow-y-auto divide-y"
            >
              {mentions.slice(0, 15).map((m) => (
                <li
                  key={m._id}
                  className="py-2 flex justify-between items-center"
                >
                  <span className="text-gray-700 text-sm">
                    {m.content}
                  </span>
                  <span
                    className={`px-2 py-1 text-white rounded text-xs capitalize ${
                      m.sentiment === "positive"
                        ? "bg-green-500"
                        : m.sentiment === "neutral"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                  >
                    {m.sentiment}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Dashboard;

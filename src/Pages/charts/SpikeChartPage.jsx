import React, { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend
} from "chart.js";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

const API = import.meta.env.VITE_API_BASE || "https://brand-tracker-backend-8gpi.onrender.com/api";

export default function SpikeChartPage() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/mentions?limit=500`).then((res) => {
      const mentions = res.data;

      // Build time buckets
      const buckets = {};
      mentions.forEach((m) => {
        const t = new Date(m.createdAt);
        const key = `${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`;
        buckets[key] = (buckets[key] || 0) + 1;
      });

      const labels = Object.keys(buckets).sort();
      const values = labels.map((l) => buckets[l]);

      // spike threshold = Previous avg * 1.4
      const spikes = values.map((v, i) => {
        if (i < 3) return false;
        const prevAvg = values.slice(i - 3, i).reduce((a, b) => a + b, 0) / 3;
        return v > prevAvg * 1.4; // spike detected
      });

      // Build data points: spikes = red points, normal = teal
      const pointColors = spikes.map((spike) =>
        spike ? "#ef4444" : "#06b6d4"
      );

      setChartData({
        labels,
        datasets: [
          {
            label: "Spike Detection",
            data: values,
            borderColor: "#06b6d4",
            backgroundColor: "rgba(6,182,212,0.15)",
            tension: 0.3,
            pointBackgroundColor: pointColors,
            pointRadius: spikes.map((s) => (s ? 8 : 4)), // big red spike points
            pointBorderWidth: 1.5
          }
        ]
      });
    });
  }, []);

  return (
    <div className="p-6">
      <Card className="shadow-xl rounded-xl bg-white/70 dark:bg-gray-900/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-800 dark:text-white">
            ⚡ Real-Time Spike Detection
          </CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Red dots highlight sudden jumps in brand mentions.
          </p>
        </CardHeader>

        <CardContent>
          {chartData ? (
            <div className="h-72">
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: {
                      ticks: { font: { size: 11 } },
                      grid: { color: "#e5e7eb30" }
                    },
                    y: {
                      ticks: { font: { size: 11 } },
                      grid: { color: "#e5e7eb30" }
                    }
                  }
                }}
              />
            </div>
          ) : (
            "Loading spike chart…"
          )}
        </CardContent>
      </Card>
    </div>
  );
}

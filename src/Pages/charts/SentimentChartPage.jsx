import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const API = import.meta.env.VITE_API_BASE || "https://brand-tracker-backend-8gpi.onrender.com/api";

export default function SentimentChartPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/mentions?limit=500`).then(res => {
      const mentions = res.data;

      const sentimentCounts = mentions.reduce(
        (acc, m) => {
          acc[m.sentiment] = (acc[m.sentiment] || 0) + 1;
          return acc;
        },
        { positive: 0, neutral: 0, negative: 0 }
      );

      setData({
        labels: Object.keys(sentimentCounts),
        datasets: [
          {
            label: "Mentions",
            data: Object.values(sentimentCounts),
            backgroundColor: ["#10b981", "#f59e0b", "#ef4444"],
            borderRadius: 8
          }
        ]
      });
    });
  }, []);

  return (
    <div className="p-6">

      <Card className="p-4 shadow-md rounded-xl bg-white/80 dark:bg-gray-900/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            Sentiment Breakdown
          </CardTitle>
        </CardHeader>

        <CardContent className="px-2">
          <div className="h-48 flex items-center">
            {data ? (
              <Bar
                data={data}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: {
                      ticks: { font: { size: 11 } },
                      grid: { display: false }
                    },
                    y: {
                      ticks: { font: { size: 11 }, stepSize: 1 },
                      grid: { color: "#e5e7eb20" }
                    }
                  }
                }}
              />
            ) : (
              "Loading..."
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

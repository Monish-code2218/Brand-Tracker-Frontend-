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

export default function TopicChartPage() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/mentions?limit=500`).then((res) => {
      const mentions = res.data;

      const topicCounts = {};
      mentions.forEach((m) => {
        topicCounts[m.topic] = (topicCounts[m.topic] || 0) + 1;
      });

      setChartData({
        labels: Object.keys(topicCounts),
        datasets: [
          {
            label: "Topics",
            data: Object.values(topicCounts),
            backgroundColor: "#60a5fa",
            borderRadius: 8,
          },
        ],
      });
    });
  }, []);

  return (
    <div className="p-6">
      <Card className="p-4 shadow-md rounded-xl bg-white/80 dark:bg-gray-900/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            Top Topics
          </CardTitle>
        </CardHeader>

        <CardContent className="px-2">
          <div className="h-64 flex items-center">
            {chartData ? (
              <Bar
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => ` ${ctx.raw} mentions`,
                      },
                    },
                  },
                  scales: {
                    x: {
                      ticks: {
                        font: { size: 11 },
                      },
                      grid: { display: false },
                    },
                    y: {
                      ticks: {
                        font: { size: 11 },
                        stepSize: 1,
                      },
                      grid: {
                        color: "#e5e7eb20",
                        drawBorder: false,
                      },
                    },
                  },
                }}
              />
            ) : (
              <div className="text-gray-400">Loading chart…</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

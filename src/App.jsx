import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { Toaster } from "react-hot-toast";

// Lazy-loaded pages (reduces bundle size)
const MentionsPage = lazy(() => import("./pages/MentionsPage"));
const SentimentChartPage = lazy(() => import("./pages/charts/SentimentChartPage"));
const TopicChartPage = lazy(() => import("./pages/charts/TopicChartPage"));
const SpikeChartPage = lazy(() => import("./pages/charts/SpikeChartPage"));
const BrandsPage = lazy(() => import("./pages/BrandsPage")); 

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      
      {/* Navbar */}
      <Navbar />
 <Toaster position="top-right" />
      {/* Main content */}
      <main className="max-w-6xl mx-auto p-6">
        
        <Suspense
          fallback={
            <div className="text-center py-20 text-gray-500">Loading…</div>
          }
        >
          <Routes>

            {/* Redirect / → /mentions */}
            <Route path="/" element={<Navigate to="/mentions" replace />} />

            {/* Pages */}
            <Route path="/mentions" element={<MentionsPage />} />
            <Route path="/brands" element={<BrandsPage />} /> {/* ⭐ NEW */}

            {/* Charts */}
            <Route path="/charts/sentiment" element={<SentimentChartPage />} />
            <Route path="/charts/topics" element={<TopicChartPage />} />
            <Route path="/charts/spikes" element={<SpikeChartPage />} />

            {/* 404 */}
            <Route
              path="*"
              element={
                <div className="text-center text-gray-600 py-20">
                  <h1 className="text-2xl font-bold mb-2">404 - Page Not Found</h1>
                  <p>The page you are looking for doesn’t exist.</p>
                </div>
              }
            />

          </Routes>
        </Suspense>

      </main>
    </div>
  );
}

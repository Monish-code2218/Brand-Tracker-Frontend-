import React, { useState } from "react";
import { motion } from "framer-motion";
import { generateMentions } from "../api/mentions";

export default function GenerateForm({ onDone }) {
  const [brand, setBrand] = useState("");
  const [keywords, setKeywords] = useState("");
  const [count, setCount] = useState(20);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!brand.trim()) return alert("Brand name is required");
    if (count <= 0) return alert("Count must be greater than 0");

    const keywordArray = keywords
      ? keywords.split(",").map((k) => k.trim()).filter(Boolean)
      : [];

    setLoading(true);

    try {
      // FIXED: Correct API params (count, brand, keywordsArray)
      await generateMentions(Number(count), brand, keywordArray);

      setBrand("");
      setKeywords("");
      setCount(20);

      onDone?.();
    } catch (e) {
      console.error(e);
      alert("Failed to generate mentions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-xl shadow border mb-6"
    >
      <h3 className="font-semibold mb-4 text-lg">Generate Mentions</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder="Brand name"
          className="p-3 border rounded-lg focus:ring focus:ring-green-200 transition"
        />

        <input
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="Keywords (comma separated)"
          className="p-3 border rounded-lg focus:ring focus:ring-yellow-200 transition"
        />

        <input
          type="number"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          className="p-3 border rounded-lg focus:ring focus:ring-blue-200 transition"
          min={1}
        />
      </div>

      <div className="mt-4 flex gap-3">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`px-5 py-2 text-white rounded-lg transition ${
            loading
              ? "bg-green-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Generating..." : "Generate"}
        </button>

        <button
          onClick={() => {
            setBrand("");
            setKeywords("");
            setCount(20);
          }}
          disabled={loading}
          className="px-5 py-2 border rounded-lg hover:bg-gray-100 transition"
        >
          Reset
        </button>
      </div>
    </motion.div>
  );
}

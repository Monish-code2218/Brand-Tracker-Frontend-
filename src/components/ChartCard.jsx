import React from "react";

export default function ChartCard({ title, children }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-6 transition-all hover:shadow-md">
      <h4 className="font-semibold text-gray-800 mb-4 text-lg">{title}</h4>
      <div className="w-full overflow-hidden">{children}</div>
    </div>
  );
}

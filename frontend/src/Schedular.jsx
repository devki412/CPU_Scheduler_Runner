import React, { useState } from "react";
import axios from "axios";

export default function SchedulerRunner() {
  const [output, setOutput] = useState("");
  const [inputs, setInputs] = useState(`3
0 5 2
1 3 1
2 8 3
1`); // Example input
  const [loading, setLoading] = useState(false);

  const runCode = async () => {
    const code = `#include <iostream> ... your full cpp code ...`; // Paste C++ code here
    setLoading(true);
    setOutput("");

    try {
      const res = await axios.post("http://localhost:5000/run", {
        code: code,
        stdin: inputs,
      });
      setOutput(res.data.stdout || res.data.stderr || res.data.compile_output);
    } catch (err) {
      console.error(err);
      setOutput("Error running code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <div className="w-full max-w-2xl bg-white shadow-xl rounded-2xl p-6">
        <h1 className="text-2xl font-bold mb-4 text-center text-blue-700">
          CPU Scheduler Runner
        </h1>

        <label className="block text-gray-700 font-medium mb-2">
          Enter Input
        </label>
        <textarea
          value={inputs}
          onChange={(e) => setInputs(e.target.value)}
          rows={8}
          className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
        />

        <button
          onClick={runCode}
          disabled={loading}
          className={`w-full mt-4 py-3 rounded-lg font-semibold shadow-md flex items-center justify-center transition ${
            loading
              ? "bg-blue-400 cursor-not-allowed text-white"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-5 w-5 mr-2 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
              Running…
            </>
          ) : (
            "▶ Run Code"
          )}
        </button>

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Output:</h2>
          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg shadow-inner overflow-x-auto font-mono text-sm">
            {output || "Your output will appear here..."}
          </pre>
        </div>
      </div>
    </div>
  );
}

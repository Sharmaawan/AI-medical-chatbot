import React, { useState } from 'react';

const PrescriptionUpload = ({ onResult }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
    setError('');
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select an image (jpg, png).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('http://127.0.0.1:8000/analyze_prescription', {
        method: 'POST',
        body: form,
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setResult(data);
      onResult?.(data);
    } catch (e) {
      setError(e?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white border border-gray-200 rounded-xl p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">Analyze Prescription (OCR)</h3>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="text-xs"
        />
        <button
          onClick={handleUpload}
          disabled={loading}
          className="px-3 py-1.5 text-xs rounded-lg bg-indigo-600 text-white disabled:opacity-50"
        >
          {loading ? 'Analyzing…' : 'Upload & Analyze'}
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-600 mt-2">{error}</p>
      )}

      {result && (
        <div className="mt-3 grid gap-2">
          <div>
            <div className="text-xs font-medium text-gray-700">Extracted Text</div>
            <pre className="text-[11px] bg-gray-50 border border-gray-200 rounded p-2 whitespace-pre-wrap max-h-40 overflow-auto">{result.extracted_text}</pre>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {result.probable_conditions?.length > 0 && (
              <div className="bg-purple-50 border border-purple-200 rounded p-2">
                <div className="font-semibold text-purple-800 mb-1">Probable Conditions</div>
                <div className="flex flex-wrap gap-1">
                  {result.probable_conditions.map((c, i) => (
                    <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full">{c.replace('_', ' ')}</span>
                  ))}
                </div>
              </div>
            )}
            {result.detected_medicines?.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded p-2">
                <div className="font-semibold text-green-800 mb-1">Medicines</div>
                <div className="flex flex-wrap gap-1">
                  {result.detected_medicines.map((m, i) => (
                    <span key={i} className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full">{m}</span>
                  ))}
                </div>
              </div>
            )}
            {result.suggested_specialists?.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded p-2">
                <div className="font-semibold text-orange-800 mb-1">Suggested Specialists</div>
                <div className="flex flex-wrap gap-1">
                  {result.suggested_specialists.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 bg-orange-100 text-orange-800 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <p className="text-[11px] text-gray-500">{result.disclaimer}</p>
        </div>
      )}
    </div>
  );
};

export default PrescriptionUpload;



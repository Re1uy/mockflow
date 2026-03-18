import { useState, useCallback } from 'react';

export default function JsonEditor({ value, onChange }) {
  const [error, setError] = useState('');

  const handleChange = useCallback((e) => {
    const raw = e.target.value;
    onChange(raw);
    try {
      JSON.parse(raw);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [onChange]);

  const handleFormat = () => {
    try {
      const formatted = JSON.stringify(JSON.parse(value), null, 2);
      onChange(formatted);
      setError('');
    } catch {}
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-gray-700">Response Body (JSON)</label>
        <button
          type="button"
          onClick={handleFormat}
          className="text-xs text-blue-600 hover:text-blue-800"
        >
          Format
        </button>
      </div>
      <textarea
        value={value}
        onChange={handleChange}
        rows={6}
        className={`w-full font-mono text-sm border rounded-md p-2 ${
          error ? 'border-red-400 bg-red-50' : 'border-gray-300'
        }`}
        placeholder='{"key": "value"}'
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getProject } from '../api/projects.js';
import { listEndpoints, createEndpoint, updateEndpoint, deleteEndpoint, getProjectLogs } from '../api/endpoints.js';
import { BASE_URL } from '../api/client.js';
import JsonEditor from '../components/JsonEditor.jsx';
import normalizePath from '../utils/normalizePath.js';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const METHOD_COLORS = { GET: 'bg-green-100 text-green-800', POST: 'bg-blue-100 text-blue-800', PUT: 'bg-yellow-100 text-yellow-800', DELETE: 'bg-red-100 text-red-800' };

const emptyForm = { method: 'GET', path: '', statusCode: 200, delayMs: 0, responseBody: '{}' };

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [endpoints, setEndpoints] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [p, e, l] = await Promise.all([
        getProject(id), listEndpoints(id), getProjectLogs(id),
      ]);
      setProject(p.project);
      setEndpoints(e.endpoints);
      setLogs(l.logs);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const resetForm = () => { setForm({ ...emptyForm }); setEditingId(null); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      JSON.parse(form.responseBody);
    } catch {
      setError('Invalid JSON in response body');
      return;
    }
    const payload = {
      method: form.method,
      path: normalizePath(form.path),
      statusCode: Number(form.statusCode),
      delayMs: Number(form.delayMs),
      responseBody: JSON.parse(form.responseBody),
    };
    try {
      if (editingId) {
        await updateEndpoint(editingId, payload);
      } else {
        await createEndpoint(id, payload);
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (ep) => {
    setEditingId(ep._id);
    setForm({
      method: ep.method,
      path: ep.path,
      statusCode: ep.statusCode,
      delayMs: ep.delayMs,
      responseBody: JSON.stringify(ep.responseBody, null, 2),
    });
    setError('');
  };

  const handleDelete = async (epId) => {
    if (!confirm('Delete this endpoint?')) return;
    try {
      await deleteEndpoint(epId);
      if (editingId === epId) resetForm();
      load();
    } catch (err) { setError(err.message); }
  };

  if (!project && !error) return <p className="text-gray-500">Loading...</p>;
  if (!project && error) return <p className="text-red-600">{error}</p>;

  const mockBase = `${BASE_URL}/mock/${project._id}`;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">{project.name}</h1>
      <p className="text-sm text-gray-500 mb-6">
        Base URL: <code className="bg-gray-100 px-2 py-0.5 rounded text-xs">{mockBase}</code>
      </p>

      {/* Endpoint Form */}
      <form onSubmit={handleSubmit} className="bg-white border rounded-lg p-4 mb-6 space-y-3">
        <h2 className="font-semibold text-sm">{editingId ? 'Edit Endpoint' : 'Create Endpoint'}</h2>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}
            className="border border-gray-300 rounded-md px-2 py-1.5 text-sm">
            {METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
          <input value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })}
            placeholder="/api/resource" required
            className="border border-gray-300 rounded-md px-2 py-1.5 text-sm col-span-1 sm:col-span-3" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">Status Code</label>
            <input type="number" min={100} max={599} value={form.statusCode}
              onChange={(e) => setForm({ ...form, statusCode: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-600">Delay (ms)</label>
            <input type="number" min={0} max={10000} value={form.delayMs}
              onChange={(e) => setForm({ ...form, delayMs: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm" />
          </div>
        </div>
        <JsonEditor value={form.responseBody} onChange={(v) => setForm({ ...form, responseBody: v })} />
        <div className="flex gap-2">
          <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-blue-700">
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Endpoints List */}
      <h2 className="font-semibold mb-3">Endpoints ({endpoints.length})</h2>
      {endpoints.length === 0 ? (
        <p className="text-sm text-gray-500 mb-6">No endpoints yet.</p>
      ) : (
        <div className="space-y-2 mb-6">
          {endpoints.map((ep) => (
            <div key={ep._id} className="bg-white border rounded-md px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded ${METHOD_COLORS[ep.method]}`}>
                    {ep.method}
                  </span>
                  <code className="text-sm">{ep.path}</code>
                  <span className="text-xs text-gray-400">→ {ep.statusCode}</span>
                  {ep.delayMs > 0 && <span className="text-xs text-gray-400">+{ep.delayMs}ms</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(ep)} className="text-xs text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(ep._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-1 font-mono">{mockBase}{ep.path}</p>
            </div>
          ))}
        </div>
      )}

      {/* Request Logs */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Recent Logs</h2>
        <button onClick={load} className="text-xs text-blue-600 hover:underline">Refresh</button>
      </div>
      {logs.length === 0 ? (
        <p className="text-sm text-gray-500">No logs yet. Call a mock endpoint to see logs here.</p>
      ) : (
        <div className="bg-white border rounded-md divide-y">
          {logs.map((log) => (
            <div key={log._id} className="px-4 py-2 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${METHOD_COLORS[log.method] || 'bg-gray-100'}`}>
                  {log.method}
                </span>
                <code className="text-xs">{log.path}</code>
              </div>
              <span className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

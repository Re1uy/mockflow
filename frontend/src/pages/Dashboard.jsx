import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listProjects, createProject, deleteProject } from '../api/projects.js';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => listProjects().then((d) => setProjects(d.projects)).catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createProject(name);
      setName('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and all its endpoints?')) return;
    try { await deleteProject(id); load(); } catch (err) { setError(err.message); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Projects</h1>

      <form onSubmit={handleCreate} className="flex gap-2 mb-6">
        <input
          value={name} onChange={(e) => setName(e.target.value)}
          placeholder="New project name" required
          className="border border-gray-300 rounded-md px-3 py-2 text-sm flex-1"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
          Create
        </button>
      </form>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {projects.length === 0 ? (
        <p className="text-gray-500 text-sm">No projects yet. Create one above.</p>
      ) : (
        <div className="space-y-2">
          {projects.map((p) => (
            <div key={p._id} className="flex items-center justify-between bg-white border rounded-md px-4 py-3">
              <Link to={`/projects/${p._id}`} className="font-medium text-blue-600 hover:underline">
                {p.name}
              </Link>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                <button onClick={() => handleDelete(p._id)} className="text-xs text-red-500 hover:text-red-700">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

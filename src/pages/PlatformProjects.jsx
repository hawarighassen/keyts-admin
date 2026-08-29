import { useState, useEffect } from 'react';
import {
  fetchProjects,
  createProject,
  deleteProject,
  uploadPdf,
  fetchCategories,
} from '../api.js';

function PlatformProjects() {
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    gitLink: '',
    pdfFile: null,
    pdfName: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
      if (data.length > 0 && !categoryId) {
        setCategoryId(data[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const loadProjects = async () => {
    if (!categoryId) return;
    setLoading(true);
    try {
      const data = await fetchProjects(categoryId);
      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categoryId) loadProjects();
  }, [categoryId]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setForm({ ...form, pdfFile: file, pdfName: file.name });
    } else {
      setError('Only PDF files are allowed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);

    try {
      let pdfName;

      if (form.pdfFile) {
        setUploading(true);
        const uploadResult = await uploadPdf(form.pdfFile);
        pdfName = uploadResult.pdfName;
        setUploading(false);
      }

      const project = await createProject({
        name: form.name,
        description: form.description,
        gitLink: form.gitLink,
        pdfName,
        categoryId,
      });

      setProjects([project, ...projects]);
      setSuccess(`Project "${project.name}" created`);
      setForm({ name: '', description: '', gitLink: '', pdfFile: null, pdfName: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete project "${name}"?`)) return;
    try {
      await deleteProject(id);
      setProjects(projects.filter((p) => p.id !== id));
      setSuccess('Project deleted');
    } catch (err) {
      setError(err.message);
    }
  };

  const categoriesList = categories.map((c) => (
    <option key={c.id} value={c.id}>
      {c.name}
    </option>
  ));

  return (
    <div className="platform-page">
      <div className="page-header">
        <h1>Platform Projects</h1>
        <p>Manage robotics projects per category</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="platform-layout">
        {/* Form */}
        <section className="add-project-card">
          <h3>Add Project</h3>
          <form onSubmit={handleSubmit} className="project-form">
            <div className="form-group">
              <label>Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Select a category</option>
                {categoriesList}
              </select>
            </div>

            <div className="form-group">
              <label>Project Name *</label>
              <input
                type="text"
                placeholder="Line-following robot"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Describe the project..."
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Git Repository Link</label>
              <input
                type="url"
                placeholder="https://github.com/org/repo"
                value={form.gitLink}
                onChange={(e) => setForm({ ...form, gitLink: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>PDF Document (optional)</label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
              />
              {form.pdfName && (
                <div className="file-info">
                  <span className="file-icon">📄</span>
                  <span>{form.pdfName}</span>
                  <button
                    type="button"
                    className="btn-remove-file"
                    onClick={() => setForm({ ...form, pdfFile: null, pdfName: '' })}
                  >
                    Remove
                  </button>
                </div>
              )}
              {uploading && <span className="uploading-indicator">Uploading...</span>}
            </div>

            <button type="submit" disabled={creating || !categoryId} className="btn-add">
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </form>
        </section>

        {/* Projects List */}
        <section className="projects-list-card">
          <div className="list-header">
            <h3>
              {categories.find((c) => c.id === categoryId)?.name || 'Projects'}
              ({projects.length})
            </h3>
            {categories.length > 1 && (
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="category-select"
              >
                {categoriesList}
              </select>
            )}
          </div>

          {loading && !projects.length ? (
            <div className="loading">Loading...</div>
          ) : (
            <table className="platform-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Git</th>
                  <th>PDF</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="name-cell">{p.name}</td>
                    <td className="desc-cell">{p.description || '—'}</td>
                    <td>
                      {p.gitLink ? (
                        <a
                          href={p.gitLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="git-link"
                        >
                          {p.gitLink}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {p.pdfUrl ? (
                        <a
                          href={`${window.location.origin}${p.pdfUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pdf-link"
                        >
                          📄 {p.pdfName?.split('-').slice(1).join('-') || 'document.pdf'}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="date-cell">
                      {new Date(p.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => handleDelete(p.id, p.name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

export default PlatformProjects;

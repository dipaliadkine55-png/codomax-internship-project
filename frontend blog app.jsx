import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/blogs';
const CATEGORIES = ['All', 'Tech', 'Lifestyle', 'Finance', 'Travel', 'General'];

export default function BlogApp() {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  
  // Form State for Create / Edit
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: '',
    category: 'Tech'
  });

  // Fetch blogs whenever search or category filter changes
  useEffect(() => {
    fetchBlogs();
  }, [search, category]);

  const fetchBlogs = async () => {
    let url = `${API_URL}?`;
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (category !== 'All') url += `category=${encodeURIComponent(category)}`;

    try {
      const res = await fetch(url);
      const result = await res.json();
      if (result.success) setBlogs(result.data);
    } catch (err) {
      console.error('Failed to fetch blogs:', err);
    }
  };

  // Handle Form Inputs
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // CREATE or UPDATE Operation
  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const endpoint = editingId ? `${API_URL}/${editingId}` : API_URL;

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        resetForm();
        fetchBlogs();
      }
    } catch (err) {
      console.error('Failed to save blog:', err);
    }
  };

  // DELETE Operation
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (res.ok) fetchBlogs();
    } catch (err) {
      console.error('Failed to delete blog:', err);
    }
  };

  // Load selected blog into form for UPDATE
  const handleEdit = (blog) => {
    setEditingId(blog._id);
    setFormData({
      title: blog.title,
      content: blog.content,
      author: blog.author,
      category: blog.category
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ title: '', content: '', author: '', category: 'Tech' });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Blog Manager</h1>

      {/* --- FORM SECTION (CREATE / UPDATE) --- */}
      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>{editingId ? 'Edit Blog' : 'Create New Blog'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            name="title"
            placeholder="Blog Title"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="author"
            placeholder="Author Name"
            value={formData.author}
            onChange={handleInputChange}
            required
          />
          <select name="category" value={formData.category} onChange={handleInputChange}>
            {CATEGORIES.filter(c => c !== 'All').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <textarea
            name="content"
            placeholder="Write blog content here..."
            rows="4"
            value={formData.content}
            onChange={handleInputChange}
            required
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit">{editingId ? 'Update Post' : 'Publish Post'}</button>
            {editingId && <button type="button" onClick={resetForm}>Cancel Edit</button>}
          </div>
        </form>
      </div>

      {/* --- SEARCH & FILTER SECTION --- */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search by title or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, padding: '8px' }}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '8px' }}>
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* --- BLOGS LIST (READ & DELETE) --- */}
      <div>
        <h3>Blogs List ({blogs.length})</h3>
        {blogs.length === 0 ? (
          <p>No blogs found.</p>
        ) : (
          blogs.map(blog => (
            <div key={blog._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '5px', marginBottom: '10px' }}>
              <h4>{blog.title} <small style={{ fontWeight: 'normal', color: '#666' }}>({blog.category})</small></h4>
              <p><em>By {blog.author}</em></p>
              <p>{blog.content}</p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => handleEdit(blog)}>Edit</button>
                <button onClick={() => handleDelete(blog._id)} style={{ color: 'red' }}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
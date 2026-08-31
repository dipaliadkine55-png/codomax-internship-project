// Example Frontend API Call (Fetch API)
const createBlog = async (title, content) => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5000/api/blogs/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ title, content })
  });
  
  return await response.json();
};
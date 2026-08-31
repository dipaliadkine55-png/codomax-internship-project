exports.createBlog = async (req, res) => {
  try {
    const { title, content, author, category, tags } = req.body;
    const newBlog = await Blog.create({ title, content, author, category, tags });
    res.status(201).json({ success: true, data: newBlog });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
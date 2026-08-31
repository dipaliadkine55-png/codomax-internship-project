/**
 * Modern Vanilla JS Single-Page Application (SPA) Controller
 * Handles routing, local state management, forms, and DOM updates.
 */

// ==========================================
// 1. Initial State & Data Store
// ==========================================
const DEFAULT_POSTS = [
  {
    id: '1',
    title: 'Mastering Modern JavaScript',
    author: 'Sarah Drasner',
    category: 'Engineering',
    date: '2026-08-20',
    excerpt: 'Explore structural patterns, reactive state management, and native web APIs for clean UI development.'
  },
  {
    id: '2',
    title: 'Designing for Mobile-First Viewports',
    author: 'Adam Argyle',
    category: 'Design',
    date: '2026-08-25',
    excerpt: 'How fluid typography, auto-fit CSS grids, and container queries streamline responsive web apps.'
  }
];

class BlogApp {
  constructor() {
    this.posts = JSON.parse(localStorage.getItem('blog_app_posts')) || DEFAULT_POSTS;
    this.init();
  }

  init() {
    this.saveState();
    this.bindEvents();
    this.renderHomeFeed();
    this.renderDashboardTable();
  }

  saveState() {
    localStorage.setItem('blog_app_posts', JSON.stringify(this.posts));
  }

  // ==========================================
  // 2. Client-Side Routing & View Toggle
  // ==========================================
  bindEvents() {
    // Navigation routing listeners
    document.querySelectorAll('[data-target]').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const pageId = trigger.getAttribute('data-target');
        this.navigateTo(pageId);
      });
    });

    // Form Submissions
    const createForm = document.getElementById('form-create-post');
    if (createForm) {
      createForm.addEventListener('submit', (e) => this.handleCreatePost(e));
    }

    const loginForm = document.getElementById('form-login');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleAuth(e, 'home'));
    }

    const registerForm = document.getElementById('form-register');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => this.handleAuth(e, 'login'));
    }
  }

  navigateTo(pageId) {
    // Toggle page views
    document.querySelectorAll('.page-view').forEach(page => page.classList.remove('active'));
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) selectedPage.classList.add('active');

    // Update nav links indicator
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-target') === pageId);
    });

    // Refresh view specific data
    if (pageId === 'home') this.renderHomeFeed();
    if (pageId === 'dashboard') this.renderDashboardTable();
  }

  // ==========================================
  // 3. Dynamic DOM Renderers
  // ==========================================
  renderHomeFeed() {
    const feedContainer = document.getElementById('blog-feed-grid');
    if (!feedContainer) return;

    if (this.posts.length === 0) {
      feedContainer.innerHTML = `<p class="empty-msg">No posts published yet. Go to Create Post to add your first article!</p>`;
      return;
    }

    feedContainer.innerHTML = this.posts.map(post => `
      <article class="card" id="post-${post.id}">
        <div class="card-body">
          <span class="badge">${this.escapeHtml(post.category || 'General')}</span>
          <h3 class="card-title">${this.escapeHtml(post.title)}</h3>
          <p class="card-excerpt">${this.escapeHtml(post.excerpt)}</p>
          <div class="card-meta">
            <span>By ${this.escapeHtml(post.author)}</span>
            <time>${post.date}</time>
          </div>
        </div>
      </article>
    `).join('');
  }

  renderDashboardTable() {
    const tableBody = document.getElementById('dashboard-posts-body');
    if (!tableBody) return;

    if (this.posts.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center;">No blog entries found.</td></tr>`;
      return;
    }

    tableBody.innerHTML = this.posts.map(post => `
      <tr>
        <td><strong>${this.escapeHtml(post.title)}</strong></td>
        <td><span class="badge">${this.escapeHtml(post.category || 'General')}</span></td>
        <td>${post.date}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="app.deletePost('${post.id}')">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  // ==========================================
  // 4. Data Operations (CRUD)
  // ==========================================
  handleCreatePost(event) {
    event.preventDefault();
    const title = document.getElementById('post-title').value.trim();
    const category = document.getElementById('post-category').value;
    const content = document.getElementById('post-content').value.trim();

    if (!title || !content) return;

    const newPost = {
      id: String(Date.now()),
      title,
      category,
      excerpt: content.length > 120 ? content.substring(0, 120) + '...' : content,
      author: 'Current User',
      date: new Date().toISOString().split('T')[0]
    };

    this.posts.unshift(newPost);
    this.saveState();
    event.target.reset();
    this.navigateTo('home');
  }

  deletePost(id) {
    if (confirm('Are you sure you want to delete this post?')) {
      this.posts = this.posts.filter(post => post.id !== id);
      this.saveState();
      this.renderDashboardTable();
    }
  }

  handleAuth(event, redirectView) {
    event.preventDefault();
    event.target.reset();
    this.navigateTo(redirectView);
  }

  // Sanitizer for safety against XSS attacks
  escapeHtml(str) {
    return String(str).replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }
}

// Global initialization
let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new BlogApp();
});
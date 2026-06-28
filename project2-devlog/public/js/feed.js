// public/js/feed.js — Vue 2 instance powering the live, filterable feed.
// Demonstrates: components, methods, events (@click), and lifecycle hooks (created/mounted).
// Data is fetched from the Express JSON API via jQuery Ajax.

// Reusable Vue component (registered globally)
Vue.component('post-card', {
  props: ['post'],
  methods: {
    excerpt(text) {
      return text.length > 110 ? text.slice(0, 110) + '…' : text;
    },
  },
  template: `
    <article class="card post-card h-100">
      <div class="card-body d-flex flex-column">
        <span class="badge badge-pill badge-secondary align-self-start mb-2">{{ post.category }}</span>
        <h5 class="card-title">{{ post.title }}</h5>
        <p class="card-text text-muted flex-grow-1">{{ excerpt(post.body) }}</p>
        <a :href="'/posts/' + post._id" class="stretched-link small">Read →</a>
      </div>
    </article>
  `,
});

new Vue({
  el: '#feed-app',
  data: {
    posts: [],
    categories: ['All'],
    active: 'All',
    loading: true,
  },
  methods: {
    // jQuery Ajax call to the Express API
    fetchPosts() {
      this.loading = true;
      const url = '/api/posts' + (this.active !== 'All' ? '?category=' + encodeURIComponent(this.active) : '');
      $.getJSON(url, (data) => {
        this.posts = data;
        this.loading = false;
      });
    },
    fetchCategories() {
      $.getJSON('/api/categories', (data) => {
        this.categories = data;
      });
    },
    selectCategory(cat) {
      this.active = cat;
      this.fetchPosts();
    },
    excerpt(text) {
      return text.length > 110 ? text.slice(0, 110) + '…' : text;
    },
  },
  // Lifecycle hook
  created() {
    this.fetchCategories();
  },
  // Lifecycle hook
  mounted() {
    this.fetchPosts();
  },
});

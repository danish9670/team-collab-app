import axios from 'axios';

const api = axios.create({
  baseURL: 'https://team-collab-app.onrender.com',
});

export default api;
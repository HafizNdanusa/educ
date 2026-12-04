import { createApp } from 'vue';
import App from './App.vue';
import './index.css';

try {
  const mountTarget = document.getElementById('app') || document.getElementById('root') || document.body;
  const app = createApp(App);
  app.config.errorHandler = (err, instance, info) => {
    console.error('EduClub Vue Error:', err, info);
  };
  app.mount(mountTarget);
  console.log('EduClub Vue Application mounted successfully on', mountTarget.id || mountTarget.tagName);
} catch (e) {
  console.error('Failed to mount EduClub Vue Application:', e);
  const root = document.getElementById('app') || document.getElementById('root');
  if (root) {
    root.innerHTML = `<div style="padding: 24px; font-family: sans-serif; color: #b91c1c;">
      <h2>Application Initialization Error</h2>
      <pre>${String(e)}</pre>
    </div>`;
  }
}

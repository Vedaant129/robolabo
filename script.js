// script.js
import { googleSignIn, currentUser, fetchApprovedProjects } from './firebase.js';

const signBtn = document.getElementById('btn-signin');
const addBtn  = document.getElementById('btn-add');
const projectsGrid = document.getElementById('projects-grid');
const template = document.getElementById('project-card-template');

signBtn.addEventListener('click', async () => {
  await googleSignIn();
  const u = currentUser();
  if (u) signBtn.textContent = 'Signed: ' + (u.displayName || u.email);
});

addBtn.addEventListener('click', () => {
  // requires sign in to add
  if (!currentUser()) {
    alert('Please sign in with Google to add a project.');
    return;
  }
  // redirect to detailed add page
  window.location.href = 'addProject.html';
});

async function renderProjects() {
  projectsGrid.innerHTML = '<p class="muted">Loading approved projects...</p>';
  try {
    const projects = await fetchApprovedProjects();
    if (!projects.length) {
      projectsGrid.innerHTML = '<p class="muted">No projects yet — check back later or submit one!</p>';
      return;
    }
    projectsGrid.innerHTML = '';
    projects.forEach(p => {
      const node = template.content.cloneNode(true);
      node.querySelector('img').src = p.imageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"></svg>';
      node.querySelector('img').alt = p.title;
      node.querySelector('.proj-title').textContent = p.title;
      node.querySelector('.proj-desc').textContent = p.shortDesc;
      node.querySelector('.difficulty').textContent = p.difficulty || 'Unknown';
      const gh = node.querySelector('.link.gh');
      const yt = node.querySelector('.link.yt');
      if (p.github) gh.href = p.github; else gh.style.display = 'none';
      if (p.demo) yt.href = p.demo; else yt.style.display = 'none';
      projectsGrid.appendChild(node);
    });
  } catch (err) {
    projectsGrid.innerHTML = '<p class="muted">Error loading projects.</p>';
    console.error(err);
  }
}

renderProjects();

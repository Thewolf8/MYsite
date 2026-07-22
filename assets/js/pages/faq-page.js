import { initPage } from '../main.js';
import { renderFaq } from '../components/faq.js';

const mount = document.getElementById('faqList');

function render() {
  if (mount) renderFaq(mount);
}

initPage('faq.html').then(render);
document.addEventListener('locallab:langchange', render);

// Render lightweight static pages from the existing project data as part of the CRA build.
const fs = require('node:fs');
const path = require('node:path');
const projects = require('../content/projects.json');
const studies = require('../src/components/Projects/caseStudies.json');
const root = path.resolve(__dirname, '..');
const domain = 'https://kevincendana.com';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const url = study => '/projects/' + study.slug + '/';
function render(study) {
  const p = projects.find(p => p.title === study.project);
  if (!p || !/^[a-z0-9-]+$/.test(study.slug) || !p.mainMedia.endsWith('.webp')) throw new Error('Invalid case study: ' + study.project);
  const title = study.heading + ' | Kevin Cendana';
  const canonical = domain + url(study);
  const image = url(study) + 'preview.webp';
  const tags = p.technologies.map(t => '<li>' + esc(t) + '</li>').join('');
  const sections = study.sections.map(([heading,text]) => '<section><h2>' + esc(heading) + '</h2><p>' + esc(text) + '</p></section>').join('\n');
  const related = studies.filter(s => s !== study).map(s => '<li><a href="' + url(s) + '">' + esc(s.heading) + '</a></li>').join('');
  const external = [[p.liveDemoLink,'View live project'], [p.githubLink,'View source code']].filter(([link]) => link).map(([link,label]) => '<a class="button secondary" href="' + esc(link) + '">' + label + ' ↗</a>').join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(study.description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(study.description)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${domain + image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/case-study.css">
<script>if(document.cookie.split('; ').includes('dark-mode=true'))document.documentElement.classList.add('dark');</script>
</head><body>
<header><nav aria-label="Main navigation"><a class="brand" href="/">Kevin Cendana<span>.</span></a><div><a href="/#projects">Portfolio</a><a href="/#contact">Contact</a></div></nav></header>
<main><article><a class="back" href="/#projects">← Back to projects</a><p class="eyebrow">PROJECT CASE STUDY</p>
<h1>${esc(study.heading)}</h1><p class="kind">${esc(study.kind)}</p><p class="intro">${esc(study.description)}</p>
<div class="actions">${external}</div>
<figure><img src="${image}" alt="${esc(study.imageAlt)}" decoding="async"><figcaption>Portfolio project screenshot</figcaption></figure>
<h2>Technologies</h2><ul class="tags">${tags}</ul>
${sections}
<aside><h2>Explore more projects</h2><ul>${related}</ul></aside>
<section class="contact"><h2>Have a project in mind?</h2><p>Explore my web development services or get in touch about your website.</p><div class="actions"><a class="button" href="/#contact">Get in touch</a><a class="button secondary" href="https://services.kevincendana.com/">View services</a></div></section>
</article></main><footer>Kevin Cendana · <a href="/">Portfolio</a></footer></body></html>`;
}
function build(output = path.join(root, 'build')) {
  if (new Set(studies.map(s => s.slug)).size !== studies.length) throw new Error('Duplicate study slug');
  for (const study of studies) {
    const p = projects.find(p => p.title === study.project);
    const dir = path.join(output, 'projects', study.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), render(study));
    fs.copyFileSync(path.join(root, 'src/images/projects_images/slideshow_images', p.mainMedia), path.join(dir, 'preview.webp'));
  }
}
if (require.main === module) build();
module.exports = { render, build, studies, url };

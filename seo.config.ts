/**
 * SEO / GEO (Generative Engine Optimization).
 *
 * El sitio es una SPA: los bots de IA (GPTBot, ClaudeBot, PerplexityBot…) y muchos
 * crawlers no ejecutan JavaScript, así que sin esto solo verían un <div id="root"> vacío.
 * En el build este plugin, usando projects.json como única fuente de datos:
 *  - inyecta datos estructurados JSON-LD (Person + proyectos) en el <head>,
 *  - inyecta una versión en HTML plano del contenido dentro de #root
 *    (React la reemplaza al montar, así que el usuario nunca la ve),
 *  - genera /sitemap.xml y /llms.txt.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

export const SITE_URL = 'https://lautaro-duran.netlify.app';

export const profile = {
  name: 'Lautaro Durán',
  jobTitle: 'Desarrollador Web Full Stack',
  locality: 'Buenos Aires',
  region: 'Buenos Aires',
  regionCode: 'AR-B',
  country: 'Argentina',
  countryCode: 'AR',
  bio: 'Desarrollador Full Stack orientado a la creación de aplicaciones web escalables con el ecosistema de JavaScript, especializado en Next.js, NestJS y TypeScript. Experiencia construyendo soluciones de punta a punta, integrando servicios BaaS (Supabase) y arquitecturas backend modernas con Prisma. Trabajo de forma remota en equipos ágiles y multidisciplinarios.',
  skills: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'NestJS', 'Node.js', 'Supabase', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'Git'],
  sameAs: ['https://github.com/LautaroLD', 'https://www.linkedin.com/in/lautaro-duran/'],
};

interface Project {
  name: string;
  type: 'simulation' | 'personal';
  period: string;
  role: string;
  info: string;
  technologies: string[];
  url?: string;
  showcase_url?: string;
}

const loadProjects = (): Project[] =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'src/assets/projects.json'), 'utf8'));

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const typeLabel = (p: Project) => (p.type === 'simulation' ? 'Simulación laboral en No Country' : 'Proyecto personal');

function jsonLd(projects: Project[]) {
  const personId = `${SITE_URL}/#person`;
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: `${profile.name} — Portfolio`,
      inLanguage: 'es',
    },
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      inLanguage: 'es',
      mainEntity: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: profile.name,
      jobTitle: profile.jobTitle,
      description: profile.bio,
      image: `${SITE_URL}/og-image.jpg`,
      url: `${SITE_URL}/`,
      sameAs: profile.sameAs,
      knowsAbout: profile.skills,
      knowsLanguage: 'es',
      address: {
        '@type': 'PostalAddress',
        addressLocality: profile.locality,
        addressRegion: profile.region,
        addressCountry: profile.countryCode,
      },
      workLocation: { '@type': 'Place', name: `Remoto · ${profile.locality}, ${profile.country}` },
    },
    ...projects.map((p) => ({
      '@type': 'CreativeWork',
      name: p.name,
      description: p.info,
      creator: { '@id': personId },
      temporalCoverage: p.period,
      keywords: p.technologies.join(', '),
      ...(p.url || p.showcase_url ? { url: p.url ?? p.showcase_url } : {}),
    })),
  ];
  // "<" escapado para que el JSON nunca pueda cerrar el <script>
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function staticContent(projects: Project[]) {
  const item = (p: Project) => `
        <article>
          <h3>${esc(p.name)}</h3>
          <p>${esc(typeLabel(p))} · ${esc(p.period)} · Rol: ${esc(p.role)}</p>
          <p>${esc(p.info)}</p>
          <p>Tecnologías: ${esc(p.technologies.join(', '))}</p>${
            p.showcase_url ? `\n          <p><a href="${esc(p.showcase_url)}">Ver Demo Day en No Country</a></p>` : ''
          }${p.url ? `\n          <p><a href="${esc(p.url)}">Visitar ${esc(p.name)}</a></p>` : ''}
        </article>`;

  // Oculto visualmente: es el mismo contenido que renderiza React, pensado para lectores sin JS.
  return `
      <div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">
        <h1>${esc(profile.name)} — ${esc(profile.jobTitle)}</h1>
        <p>${esc(profile.locality)}, ${esc(profile.country)} · Trabajo remoto</p>
        <p>${esc(profile.bio)}</p>
        <p>Stack: ${esc(profile.skills.join(', '))}</p>
        <h2>Simulaciones laborales</h2>${projects.filter((p) => p.type === 'simulation').map(item).join('')}
        <h2>Proyectos personales</h2>${projects.filter((p) => p.type === 'personal').map(item).join('')}
        <h2>Contacto</h2>
        <p>${profile.sameAs.map((u) => `<a href="${u}">${u}</a>`).join(' · ')}</p>
      </div>
    `;
}

function llmsTxt(projects: Project[]) {
  const block = (p: Project) =>
    [
      `### ${p.name}`,
      `- Tipo: ${typeLabel(p)}`,
      `- Período: ${p.period}`,
      `- Rol: ${p.role}`,
      `- Tecnologías: ${p.technologies.join(', ')}`,
      ...(p.showcase_url ? [`- Demo Day: ${p.showcase_url}`] : []),
      ...(p.url ? [`- Sitio: ${p.url}`] : []),
      '',
      p.info,
      '',
    ].join('\n');

  return [
    `# ${profile.name} — ${profile.jobTitle}`,
    '',
    `> ${profile.bio}`,
    '',
    `- Ubicación: ${profile.locality}, ${profile.country} (trabajo remoto)`,
    `- Stack principal: ${profile.skills.join(', ')}`,
    `- Portfolio: ${SITE_URL}/`,
    ...profile.sameAs.map((u) => `- ${u.includes('github') ? 'GitHub' : 'LinkedIn'}: ${u}`),
    '',
    '## Simulaciones laborales (No Country)',
    '',
    'Productos desarrollados en equipos multidisciplinarios (desarrollo, QA, diseño y producto) para la necesidad de negocio de un cliente real, en ciclos de 5 a 6 semanas con metodología ágil.',
    '',
    ...projects.filter((p) => p.type === 'simulation').map(block),
    '## Proyectos personales',
    '',
    ...projects.filter((p) => p.type === 'personal').map(block),
  ].join('\n');
}

export function seoPlugin(): Plugin {
  return {
    name: 'portfolio-seo',
    transformIndexHtml(html) {
      const projects = loadProjects();
      return html
        .replace('<div id="root"></div>', `<div id="root">${staticContent(projects)}</div>`)
        .replace('</head>', `    <script type="application/ld+json">${jsonLd(projects)}</script>\n  </head>`);
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`,
      });
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt(loadProjects()) });
    },
  };
}

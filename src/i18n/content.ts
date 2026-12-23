/* All texts and personal data. Sources: CV (2026) and the READMEs of the projects. */
export const profile = {
  name: 'Jose Centeno',
  initials: 'JC',
  role: 'Frontend Engineer',
  email: 'josemcentenoc@gmail.com',
  github: 'https://github.com/JoseMcmW',
  linkedin: 'https://www.linkedin.com/in/josemcentenoc/',
};

// one list per group, in the order of `groups` below
const skills = [
  ['React', 'TypeScript', 'JavaScript', 'React Native (Expo)', 'HTML5', 'CSS3', 'Tailwind CSS', 'shadcn/ui', 'SCSS'],
  ['TanStack Query', 'Zustand', 'Redux', 'Context API', 'React Hook Form', 'Zod', 'Formik', 'Yup'],
  ['Node.js', 'Express', 'NestJS', 'PostgreSQL', 'Prisma', 'REST APIs', 'WebSockets', 'JWT', 'LTI 1.3', 'Firebase App Check'],
  ['Git', 'Docker', 'GitHub Actions', 'Vite', 'AWS', 'Azure', 'Jest', 'Vitest', 'Testing Library', 'Playwright', 'Sentry'],
  ['Claude Code', 'Skills', 'MCPs', 'Cursor', 'Windsurf', 'Kiro', 'Antigravity'],
];

// what does not change with the language; `es` and `en` add the texts, in this order
const repos = [
  {
    name: 'Robot Commander',
    tags: ['React', 'TypeScript', 'Three.js', 'LangGraph.js', 'TensorFlow.js', 'Tailwind CSS'],
    code: 'https://github.com/JoseMcmW/robot-commander',
    demo: 'https://robot-commander.vercel.app',
  },
  {
    name: 'Reusable Components',
    tags: ['React', 'NestJS', 'TypeScript', 'Docker'],
    code: 'https://github.com/JoseMcmW/reusable-components',
    demo: '',
  },
  {
    name: 'Portfolio',
    tags: ['Astro', 'Three.js', 'GSAP', 'Lenis', 'TypeScript'],
    code: 'https://github.com/JoseMcmW/portfolio-duna',
    demo: '',
  },
];

type Texts = { sub: string; headline: string; text: string };
const projects = (texts: Texts[]) => texts.map((t, i) => ({ ...repos[i], ...t }));

// The CVs live in Google Drive: upload a new version there ("Manage versions") and the link stays.
const drive = (id: string) => ({
  view: `https://drive.google.com/file/d/${id}/view`,
  download: `https://drive.google.com/uc?export=download&id=${id}`,
});

const es = {
  meta: 'Jose Centeno, Frontend Engineer en Buenos Aires. Aplicaciones web y móviles con React, TypeScript y React Native.',
  nav: { home: 'Inicio', about: 'Sobre mí', skills: 'Habilidades', projects: 'Proyectos', contact: 'Contacto', talk: 'Hablemos ↗', menu: 'Abrir menú', lang: 'Idioma' },
  loading: 'Cargando',
  cvFile: drive('1CGmDKf8p8ldWm1AaVLJAnB8WtYvjvSgZ'),
  hero: { hello: 'Hola, soy', text: 'Construyo aplicaciones web y móviles con React, TypeScript y React Native, cuidando el rendimiento y que el código sea fácil de mantener.', projects: 'Ver proyectos', cv: 'CV (PDF) ↗' },
  about: {
    eyebrow: 'Sobre mí',
    title: 'Frontend Engineer enfocado en el rendimiento.',
    text: 'Más de 3 años en equipos Scrum: rendimiento y gestión de datos, integraciones complejas (APIs REST, LTI 1.3, Firebase), Node.js de extremo a extremo y monitoreo con Sentry. Trabajo a diario con Claude Code, sin soltar la arquitectura ni la calidad.',
    stats: [['3+', 'Años de experiencia'], ['-90%', 'Llamadas redundantes (hasta)'], ['3', 'Empresas']],
    cv: 'Descargar CV ↓',
    cta: 'Contactar',
  },
  skills: { eyebrow: 'Habilidades y tecnologías', title: 'Mi caja de herramientas.', groups: ['Frontend y móvil', 'Estado y formularios', 'Backend e integraciones', 'Herramientas, cloud y calidad', 'Desarrollo asistido por IA'].map((name, i) => ({ name, items: skills[i] })) },
  projects: {
    eyebrow: 'Selección de trabajo',
    title: 'Proyectos destacados.',
    code: 'GitHub ↗',
    demo: 'Demo ↗',
    items: projects([
      { sub: 'Un robot 3D que obedece por voz', headline: 'Voz + visión', text: 'Controla un robot simulado con la voz o por texto. Un grafo de agentes interpreta la orden, encuentra el objeto (en una escena virtual o con la cámara web), planifica la ruta y conduce hasta allí.' },
      { sub: 'Componentes listos para copiar', headline: 'Auth con roles', text: 'Catálogo público de componentes para arrancar apps nuevas, cada uno con documentación, registro de cambios y versión. El primero resuelve el acceso con correo y con Google, sesiones por cookie y roles (React + NestJS).' },
      { sub: 'Este sitio', headline: 'Un enjambre que guía', text: 'Un enjambre de miles de partículas dibuja una figura por sección, reacciona al ratón y sale a buscar la sección cuando usas los botones. En español e inglés.' },
    ]),
  },
  contact: { pill: 'Disponible para nuevas oportunidades', title: 'Trabajemos juntos.', text: '¿Tienes un proyecto en mente o buscas un frontend engineer? Escríbeme.', email: 'CORREO', copy: 'Copiar correo', copied: 'Copiado ✓', send: 'Enviar correo ↗', top: 'ARRIBA ↑' },
};

const en: typeof es = {
  meta: 'Jose Centeno, Frontend Engineer in Buenos Aires. Web and mobile apps with React, TypeScript and React Native.',
  nav: { home: 'Home', about: 'About', skills: 'Skills', projects: 'Projects', contact: 'Contact', talk: 'Let’s Talk ↗', menu: 'Open menu', lang: 'Language' },
  loading: 'Loading',
  cvFile: drive('1f4mwtPVVsWpOu9wg_kbZ7_bL1n1NDHVd'),
  hero: { hello: 'Hi, I am', text: 'I build web and mobile applications with React, TypeScript and React Native, with an eye on performance and on code that stays easy to maintain.', projects: 'View Projects', cv: 'Resume (PDF) ↗' },
  about: {
    eyebrow: 'About Me',
    title: 'Frontend Engineer focused on performance.',
    text: '3+ years in Scrum teams: performance and data management, complex integrations (REST APIs, LTI 1.3, Firebase), Node.js end to end and monitoring with Sentry. I work with Claude Code daily, while owning architecture and quality.',
    stats: [['3+', 'Years of experience'], ['-90%', 'Redundant requests (up to)'], ['3', 'Companies']],
    cv: 'Download Resume ↓',
    cta: 'Get in touch',
  },
  skills: { eyebrow: 'Skills & Technologies', title: 'My toolkit.', groups: ['Frontend & mobile', 'State & forms', 'Backend & integrations', 'Tools, cloud & quality', 'AI-assisted development'].map((name, i) => ({ name, items: skills[i] })) },
  projects: {
    eyebrow: 'Portfolio Showcase',
    title: 'Featured projects.',
    code: 'GitHub ↗',
    demo: 'Demo ↗',
    items: projects([
      { sub: 'A 3D robot that obeys your voice', headline: 'Voice + vision', text: 'Drive a simulated robot by voice or text. A graph of agents reads the command, finds the object (in a virtual scene or through your webcam), plans the route and drives there.' },
      { sub: 'Ready-to-copy components', headline: 'Auth with roles', text: 'A public catalogue of components to start new apps, each with its own docs, changelog and version. The first one covers email and Google sign-in, cookie sessions and roles (React + NestJS).' },
      { sub: 'This site', headline: 'A swarm as a guide', text: 'A swarm of thousands of particles draws one figure per section, reacts to the mouse and goes looking for a section when you use the buttons. In Spanish and English.' },
    ]),
  },
  contact: { pill: 'Available for opportunities', title: 'Let’s work together.', text: 'Have a project in mind or looking for a frontend engineer? Reach out directly.', email: 'EMAIL', copy: 'Copy Email', copied: 'Copied ✓', send: 'Send Email ↗', top: 'TOP ↑' },
};

export const content = { es, en };
export type Lang = keyof typeof content;

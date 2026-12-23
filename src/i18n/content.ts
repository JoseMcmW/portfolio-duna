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
  ['React', 'Next.js', 'TypeScript', 'JavaScript', 'React Native (Expo)', 'HTML5', 'CSS3', 'Tailwind CSS', 'shadcn/ui', 'SCSS'],
  ['TanStack Query', 'Zustand', 'Redux', 'Context API', 'React Hook Form', 'Zod', 'Formik', 'Yup'],
  ['Node.js', 'Express', 'NestJS', 'PostgreSQL', 'Prisma', 'REST APIs', 'WebSockets', 'JWT', 'LTI 1.3', 'Firebase App Check'],
  ['Git', 'Docker', 'GitHub Actions', 'Vite', 'Google Cloud Run', 'AWS', 'Azure', 'Jest', 'Vitest', 'Testing Library', 'Playwright', 'Sentry'],
  ['Claude Code', 'Gemini', 'Skills', 'MCPs', 'Cursor', 'Windsurf', 'Kiro', 'Antigravity'],
];

// counted from the lists, so it follows them
const toolCount = `${skills.flat().length}+`;

// what does not change with the language; `es` and `en` add the texts, in this order
const repos = [
  {
    name: 'Robot Commander',
    shot: '/projects/robot-commander.webp',
    tags: ['React', 'TypeScript', 'Three.js', 'LangGraph.js', 'TensorFlow.js', 'Tailwind CSS', 'Gemini 3.5 Flash-Lite', 'Google AI Studio'],
    code: 'https://github.com/JoseMcmW/robot-commander',
    demo: 'https://robot-commander.vercel.app',
  },
  {
    name: 'Reusable Components',
    shot: '/projects/reusable-components.webp',
    tags: ['React', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'OAuth 2.0', 'OIDC', 'Docker', 'Playwright'],
    code: 'https://github.com/JoseMcmW/reusable-components',
    demo: '',
  },
  {
    name: 'Portfolio',
    shot: '/projects/portfolio.webp',
    tags: ['Astro', 'Three.js', 'GSAP', 'Lenis', 'TypeScript'],
    code: 'https://github.com/JoseMcmW/portfolio-duna',
    demo: '',
  },
  {
    name: 'CalculaFácil',
    shot: '/projects/calcula-facil.webp',
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'Gemini', 'Playwright', 'Vercel'],
    code: 'https://github.com/JoseMcmW/calcula-facil-web-app',
    demo: 'https://calcula-facil-app.vercel.app',
  },
  {
    // private repository: no links
    name: 'Mis Finanzas',
    shot: '/projects/mis-finanzas.webp',
    tags: ['React', 'TypeScript', 'NestJS', 'PostgreSQL', 'Prisma', 'TanStack Query', 'Zod', 'OIDC', 'Tesseract.js', 'Docker', 'Playwright'],
    code: '',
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
  hero: { hello: 'Hola, soy', text: 'Me apasiona crear apps web y móviles fluidas y confiables con React, TypeScript y React Native, potenciadas por AI-assisted workflows con human in the loop para asegurar la calidad.', projects: 'Ver proyectos', cv: 'CV (PDF) ↗' },
  about: {
    eyebrow: 'Sobre mí',
    title: 'Frontend Engineer.',
    text: 'Llevo más de 3 años construyendo aplicaciones web y móviles en equipos con metodología Scrum, de principio a fin: interfaces con React, React Native y TypeScript, estado con Zustand y TanStack Query, APIs con Node.js y NestJS, persistencia en PostgreSQL con Prisma, calidad con Jest y Playwright, y monitoreo con Sentry.',
    stats: [['3+', 'Años de experiencia'], [toolCount, 'Tecnologías y herramientas'], ['-90%', 'Llamadas redundantes a la API']],
    cv: 'Descargar CV ↓',
    cta: 'Contactar',
  },
  skills: { eyebrow: 'Habilidades y tecnologías', title: 'Herramientas modernas.', groups: ['Frontend y móvil', 'Estado y formularios', 'Backend e integraciones', 'Herramientas, cloud y calidad', 'Desarrollo asistido por IA'].map((name, i) => ({ name, items: skills[i] })) },
  projects: {
    eyebrow: 'Muestra de portfolio',
    title: 'Proyectos destacados.',
    code: 'GitHub ↗',
    demo: 'Demo ↗',
    items: projects([
      { sub: 'Un robot 3D que obedece por voz', headline: 'Voz + visión', text: 'Controla un robot simulado con la voz o por texto. Los comandos simples se resuelven con reglas y el lenguaje libre con Gemini 3.5 Flash-Lite, desde Google AI Studio. Un grafo de agentes encuentra el objeto, planifica la ruta y conduce hasta allí.' },
      { sub: 'Catálogo de componentes para reutilizar', headline: 'Auth con roles', text: 'Catálogo público de componentes para arrancar apps nuevas. El primero resuelve el acceso con correo y Google (OAuth 2.0 / OpenID Connect con PKCE), sesiones por cookie, protección CSRF, límite de intentos y roles.' },
      { sub: 'Mi portfolio 2027', headline: 'Un enjambre que guía', text: 'Un enjambre de miles de partículas dibuja una figura por sección, reacciona al ratón y sale a buscar la sección cuando usas los botones. En español e inglés.' },
      { sub: 'Calculadoras online en cinco idiomas', headline: '12 calculadoras', text: 'Calculadoras de finanzas, salud y matemáticas con Next.js, pensadas para SEO. El divisor de cuentas lee la foto del ticket con Gemini y reparte el gasto entre cada persona.' },
      { sub: 'Proyecto privado · en desarrollo', headline: 'Pesos y dólares', text: 'Finanzas personales en ARS y USD en una web responsive: cuentas, tarjetas, ahorros, gastos compartidos, importación de resúmenes en PDF e importes cifrados con AES-256. Próximamente, landing y app móvil con React Native y Expo.' },
    ]),
  },
  contact: { pill: 'Disponible para nuevas oportunidades', title: 'Trabajemos juntos.', text: '¿Tienes un proyecto en mente o buscas un frontend engineer? Escríbeme.', email: 'CORREO', copy: 'Copiar correo', copied: 'Copiado ✓', send: 'Enviar correo ↗', top: 'ARRIBA ↑' },
};

const en: typeof es = {
  meta: 'Jose Centeno, Frontend Engineer in Buenos Aires. Web and mobile apps with React, TypeScript and React Native.',
  nav: { home: 'Home', about: 'About', skills: 'Skills', projects: 'Projects', contact: 'Contact', talk: 'Let’s Talk ↗', menu: 'Open menu', lang: 'Language' },
  loading: 'Loading',
  cvFile: drive('1f4mwtPVVsWpOu9wg_kbZ7_bL1n1NDHVd'),
  hero: { hello: 'Hi, I am', text: 'Passionate about building smooth, reliable web and mobile apps with React, TypeScript and React Native, powered by AI-assisted workflows with a human in the loop to ensure quality.', projects: 'View Projects', cv: 'Resume (PDF) ↗' },
  about: {
    eyebrow: 'About Me',
    title: 'Frontend Engineer.',
    text: 'For over 3 years I have been building web and mobile apps in Scrum teams, end to end: interfaces with React, React Native and TypeScript, state with Zustand and TanStack Query, APIs with Node.js and NestJS, persistence in PostgreSQL with Prisma, quality with Jest and Playwright, and monitoring with Sentry.',
    stats: [['3+', 'Years of experience'], [toolCount, 'Tools & technologies'], ['-90%', 'Redundant API calls']],
    cv: 'Download Resume ↓',
    cta: 'Get in touch',
  },
  skills: { eyebrow: 'Skills & Technologies', title: 'Modern tools.', groups: ['Frontend & mobile', 'State & forms', 'Backend & integrations', 'Tools, cloud & quality', 'AI-assisted development'].map((name, i) => ({ name, items: skills[i] })) },
  projects: {
    eyebrow: 'Portfolio Showcase',
    title: 'Featured projects.',
    code: 'GitHub ↗',
    demo: 'Demo ↗',
    items: projects([
      { sub: 'A 3D robot that obeys your voice', headline: 'Voice + vision', text: 'Drive a simulated robot by voice or text. Simple commands are solved with rules and free-form language with Gemini 3.5 Flash-Lite, from Google AI Studio. A graph of agents finds the object, plans the route and drives there.' },
      { sub: 'A catalogue of reusable components', headline: 'Auth with roles', text: 'A public catalogue of components to start new apps. The first one covers email and Google sign-in (OAuth 2.0 / OpenID Connect with PKCE), cookie sessions, CSRF protection, rate limiting and roles.' },
      { sub: 'My 2027 portfolio', headline: 'A swarm as a guide', text: 'A swarm of thousands of particles draws one figure per section, reacts to the mouse and goes looking for a section when you use the buttons. In Spanish and English.' },
      { sub: 'Online calculators in five languages', headline: '12 calculators', text: 'Finance, health and maths calculators built with Next.js, designed for SEO. The bill splitter reads a photo of the receipt with Gemini and shares the cost between each person.' },
      { sub: 'Private project · in progress', headline: 'Pesos and dollars', text: 'Personal finance in ARS and USD as a responsive web app: accounts, cards, savings, shared expenses, PDF statement import and amounts encrypted with AES-256. A landing page and a React Native + Expo mobile app are coming next.' },
    ]),
  },
  contact: { pill: 'Available for opportunities', title: 'Let’s work together.', text: 'Have a project in mind or looking for a frontend engineer? Reach out directly.', email: 'EMAIL', copy: 'Copy Email', copied: 'Copied ✓', send: 'Send Email ↗', top: 'TOP ↑' },
};

export const content = { es, en };
export type Lang = keyof typeof content;

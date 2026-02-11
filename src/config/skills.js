/**
 * Shared skills configuration
 * Used by both job offers and alumni experiences for matching
 */

// Base skills organized by category
export const SKILLS_DATABASE = {
  // Programming Languages
  languages: [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'C#',
    'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Dart', 'Scala',
    'R', 'MATLAB', 'SQL', 'Shell/Bash', 'PowerShell'
  ],

  // Frontend
  frontend: [
    'React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js', 'Svelte',
    'HTML5', 'CSS3', 'Sass/SCSS', 'Tailwind CSS', 'Bootstrap',
    'Material UI', 'Ant Design', 'jQuery', 'Redux', 'Zustand',
    'React Native', 'Flutter', 'Electron'
  ],

  // Backend
  backend: [
    'Node.js', 'Express.js', 'NestJS', 'Django', 'Flask', 'FastAPI',
    'Spring Boot', 'Laravel', 'Ruby on Rails', 'ASP.NET',
    'GraphQL', 'REST API', 'gRPC', 'WebSocket', 'Microservices'
  ],

  // Databases
  databases: [
    'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
    'SQLite', 'Oracle', 'SQL Server', 'Cassandra', 'DynamoDB',
    'Firebase', 'Supabase', 'Prisma', 'Sequelize', 'TypeORM'
  ],

  // DevOps & Cloud
  devops: [
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'OVH',
    'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab CI', 'Terraform',
    'Ansible', 'Linux', 'Nginx', 'Apache', 'Vercel', 'Netlify'
  ],

  // Data & AI
  dataAI: [
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch',
    'Pandas', 'NumPy', 'Scikit-learn', 'NLP', 'Computer Vision',
    'Data Analysis', 'Data Visualization', 'Tableau', 'Power BI',
    'Big Data', 'Spark', 'Hadoop', 'ETL'
  ],

  // Security
  security: [
    'Cybersécurité', 'Pentest', 'OWASP', 'Cryptographie',
    'OAuth', 'JWT', 'SSL/TLS', 'Firewall', 'SIEM', 'SOC'
  ],

  // Project & Methodology
  methodology: [
    'Agile', 'Scrum', 'Kanban', 'Git', 'GitHub', 'GitLab',
    'Jira', 'Confluence', 'Notion', 'Trello', 'Asana',
    'UML', 'Design Patterns', 'Clean Code', 'TDD', 'BDD'
  ],

  // Soft Skills
  softSkills: [
    'Management', 'Leadership', 'Communication', 'Travail en équipe',
    'Gestion de projet', 'Problem Solving', 'Autonomie', 'Adaptabilité',
    'Présentation', 'Négociation', 'Mentorat', 'Formation'
  ],

  // Business & Domain
  business: [
    'Product Management', 'Business Analysis', 'UX/UI Design',
    'SEO', 'Marketing Digital', 'E-commerce', 'Fintech',
    'ERP', 'CRM', 'SAP', 'Odoo', 'Salesforce'
  ]
};

// Flattened list of all skills for search
export const ALL_SKILLS = Object.values(SKILLS_DATABASE).flat();

/**
 * Search skills by query with relevance scoring
 * @param {string} query - Search query
 * @param {number} limit - Max results to return
 * @param {string[]} exclude - Skills to exclude from results
 * @returns {Array<{skill: string, score: number}>}
 */
export function searchSkills(query, limit = 3, exclude = []) {
  if (!query || query.length < 1) {
    return [];
  }

  const normalizedQuery = query.toLowerCase().trim();
  const excludeSet = new Set(exclude.map(s => s.toLowerCase()));

  const results = ALL_SKILLS
    .filter(skill => !excludeSet.has(skill.toLowerCase()))
    .map(skill => {
      const normalizedSkill = skill.toLowerCase();
      let score = 0;

      // Exact match gets highest score
      if (normalizedSkill === normalizedQuery) {
        score = 100;
      }
      // Starts with query gets high score
      else if (normalizedSkill.startsWith(normalizedQuery)) {
        score = 80 - (normalizedSkill.length - normalizedQuery.length);
      }
      // Contains query
      else if (normalizedSkill.includes(normalizedQuery)) {
        const index = normalizedSkill.indexOf(normalizedQuery);
        score = 60 - index;
      }
      // Fuzzy match - query terms in skill
      else {
        const queryWords = normalizedQuery.split(/\s+/);
        const matchedWords = queryWords.filter(word =>
          normalizedSkill.includes(word)
        );
        if (matchedWords.length > 0) {
          score = 30 + (matchedWords.length / queryWords.length) * 20;
        }
      }

      return { skill, score };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}

/**
 * Get skill category
 * @param {string} skill - Skill to find
 * @returns {string|null} Category name or null
 */
export function getSkillCategory(skill) {
  const normalizedSkill = skill.toLowerCase();

  for (const [category, skills] of Object.entries(SKILLS_DATABASE)) {
    if (skills.some(s => s.toLowerCase() === normalizedSkill)) {
      return category;
    }
  }

  return null;
}

/**
 * Match skills between a job offer and an alumni profile
 * @param {string[]} requiredSkills - Skills required by job offer
 * @param {string[]} profileSkills - Skills in alumni profile
 * @returns {{matched: string[], missing: string[], matchRate: number}}
 */
export function matchSkills(requiredSkills, profileSkills) {
  const normalizedProfile = new Set(profileSkills.map(s => s.toLowerCase()));

  const matched = [];
  const missing = [];

  for (const skill of requiredSkills) {
    if (normalizedProfile.has(skill.toLowerCase())) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  const matchRate = requiredSkills.length > 0
    ? Math.round((matched.length / requiredSkills.length) * 100)
    : 0;

  return { matched, missing, matchRate };
}

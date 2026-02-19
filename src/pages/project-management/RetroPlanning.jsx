import Dataset from '../../components/dataset/Dataset';

/**
 * RetroPlanning - Dataset page listing all retro-planning projects
 *
 * Config: src/config/datasets/retroProjects.config.js
 * Routes:
 *   /retro-planning          → this page (project list)
 *   /retro-planning/new      → NewRetroProject (form)
 *   /retro-planning/:id      → RetroProjectDetail (detail)
 */
export default function RetroPlanning() {
  return <Dataset configId="retroProjects" />;
}

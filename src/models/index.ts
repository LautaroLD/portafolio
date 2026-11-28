export type ProjectType = 'simulation' | 'personal';

export interface Project {
  name: string;
  type: ProjectType;
  period: string;
  role: string;
  info: string;
  technologies: string[];
  url?: string;
  showcase_url?: string;
}

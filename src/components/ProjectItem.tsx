import { Project } from '../models';

const externalIcon = (
  <svg className='w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M7 17L17 7M17 7H8M17 7v9' />
  </svg>
);

const buttonClass =
  'group/btn inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm font-semibold rounded-lg hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors';

function ProjectItem({ project }: { project: Project }) {
  const { name, period, role, info, technologies, url, showcase_url } = project;

  return (
    <article className='project-observe opacity-0 project-card glassmorphism-strong rounded-2xl p-6 md:p-8 flex flex-col gap-5 transition-colors duration-300 hover:border-gray-600 dark:hover:border-gray-400'>
      {/* Meta */}
      <div className='flex flex-wrap items-center justify-between gap-3 text-sm'>
        <span className='px-3 py-1 rounded-full font-medium border bg-white text-gray-700 border-gray-300 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700'>
          {role}
        </span>
        <time className='font-mono text-gray-600 dark:text-gray-400'>{period}</time>
      </div>

      {/* Title */}
      <h3 className='flex items-center gap-3 text-2xl md:text-3xl font-bold text-gray-900 dark:text-white'>
        {name}
        {url && (
          <span className='inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400'>
            <span className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse' aria-hidden='true' />
            En línea
          </span>
        )}
      </h3>

      <p className='text-gray-700 dark:text-gray-300 leading-relaxed'>{info}</p>

      {/* Stack */}
      <ul className='flex flex-wrap gap-2' aria-label='Tecnologías'>
        {technologies.map((tech) => (
          <li
            key={tech}
            className='px-2.5 py-1 text-xs font-medium bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-md border border-gray-300 dark:border-gray-700'
          >
            {tech}
          </li>
        ))}
      </ul>

      {/* Links */}
      {(showcase_url || url) && (
        <div className='mt-auto flex flex-wrap gap-3 pt-2'>
          {showcase_url && (
            <a href={showcase_url} target='_blank' rel='noopener noreferrer' className={buttonClass} aria-label={`Ver Demo Day de ${name} en No Country`}>
              Ver Demo Day
              {externalIcon}
            </a>
          )}
          {url && (
            <a href={url} target='_blank' rel='noopener noreferrer' className={buttonClass} aria-label={`Visitar sitio de ${name}`}>
              Visitar sitio
              {externalIcon}
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default ProjectItem;

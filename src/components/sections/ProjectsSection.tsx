import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import ProjectItem from '../ProjectItem';
import proyectos from '../../assets/projects.json';
import { Project, ProjectType } from '../../models';

const projects = proyectos as Project[];

const TABS: { id: ProjectType; label: string; description: string }[] = [
  {
    id: 'simulation',
    label: 'Simulaciones laborales',
    description:
      'Productos desarrollados en No Country junto a equipos multidisciplinarios (desarrollo, QA, diseño y producto), resolviendo la necesidad de negocio de un cliente real en ciclos de 5 a 6 semanas con metodología ágil.',
  },
  {
    id: 'personal',
    label: 'Proyectos personales',
    description: 'Productos que diseño, desarrollo y mantengo por mi cuenta, de punta a punta.',
  },
];

function ProjectsSection() {
  const [activeTab, setActiveTab] = useState<ProjectType>('simulation');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visibleProjects = projects.filter((p) => p.type === activeTab);
  const current = TABS.find((t) => t.id === activeTab)!;

  // Fade-in de las tarjetas; se vuelve a registrar al cambiar de pestaña
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('animate-fade-in-up'), index * 100);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('#projects .project-observe').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [activeTab]);

  // Navegación con flechas entre pestañas (patrón ARIA tabs)
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id='projects' className='relative min-h-screen bg-white dark:bg-gray-950 py-20 px-6 lg:px-12 transition-colors duration-500'>
      <div className='relative z-10 max-w-7xl mx-auto'>
        {/* Section header */}
        <div className='text-center mb-12 space-y-4'>
          <h2 className='text-5xl md:text-6xl font-bold text-gray-900 dark:text-white inline-block'>
            Mis Proyectos
          </h2>
          <div className='w-32 h-1 bg-gray-800 dark:bg-gray-300 mx-auto rounded-full' />
        </div>

        {/* Tabs */}
        <div className='flex justify-center mb-6'>
          <div
            role='tablist'
            aria-label='Tipo de proyecto'
            className='inline-flex w-full sm:w-auto p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700'
          >
            {TABS.map((tab, index) => {
              const selected = tab.id === activeTab;
              const count = projects.filter((p) => p.type === tab.id).length;
              return (
                <button
                  key={tab.id}
                  ref={(el) => (tabRefs.current[index] = el)}
                  id={`tab-${tab.id}`}
                  role='tab'
                  type='button'
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg text-sm sm:text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 ${
                    selected
                      ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 shadow'
                      : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      selected ? 'bg-white/20 dark:bg-gray-900/15' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className='text-center text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10'>{current.description}</p>

        {/* Projects grid */}
        <div
          id={`panel-${activeTab}`}
          role='tabpanel'
          aria-labelledby={`tab-${activeTab}`}
          className='grid gap-6 lg:grid-cols-2'
        >
          {visibleProjects.map((project) => (
            <ProjectItem key={project.name + project.period} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsSection;

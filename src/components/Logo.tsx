import logo from '../assets/favicon.ico';

export default function Logo() {
  return (
    <a
      href='#'
      onClick={(e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      className='fixed top-6 left-6 z-50 block w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden ring-2 ring-white/80 dark:ring-gray-800 shadow-md hover:scale-110 transition-transform duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500'
      aria-label='Lautaro Durán, volver al inicio'
    >
      <img src={logo} alt='' width={48} height={48} className='w-full h-full object-cover scale-[1.15]' />
    </a>
  );
}

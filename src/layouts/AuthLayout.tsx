import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Logo } from '@/components/common/Logo';
import { BuildingIllustration } from '@/assets/BuildingIllustration';
import { appConfig } from '@/config/app';
import { Outlet } from 'react-router-dom';

export function AuthLayout({ wide = false }: { wide?: boolean }) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-primary px-12 py-10 text-white lg:flex">
        <Logo inverted />
        <div className="max-w-md">
          <h1 className="text-4xl font-bold tracking-tight">{appConfig.name}</h1>
          <p className="mt-3 text-lg text-white/85">{appConfig.tagline}</p>
          <div className="mt-10">
            <BuildingIllustration />
          </div>
        </div>
        <p className="max-w-sm text-sm text-white/75">{appConfig.description}</p>
      </section>

      <section className={wide ? 'relative flex items-center justify-center px-5 py-5 sm:px-10 lg:py-3' : 'relative flex items-center justify-center px-5 py-10 sm:px-10'}>
        <ThemeToggle className="absolute top-3 right-3" />
        <div className={wide ? 'w-full max-w-xl' : 'w-full max-w-md'}>
          <div className={wide ? 'mb-5 lg:hidden' : 'mb-8 lg:hidden'}>
            <Logo />
            <p className="typo-secondary mt-2">{appConfig.tagline}</p>
          </div>
          <Outlet />
        </div>
      </section>
    </div>
  );
}

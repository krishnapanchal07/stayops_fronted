import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Avatar } from '@/components/common/Avatar';
import { Dropdown } from '@/components/common/Dropdown';
import { Logo } from '@/components/common/Logo';
import type { User } from '@/types/user';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { getHomePath } from '@/routes/paths';
import { setMobileNavOpen } from '@/store/slices/uiSlice';
import { getProfilePath } from '@/utils/profilePath';
import { ChevronDown, LogOut, Menu, UserCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface TopbarProps {
  user: User;
  onLogout: () => void;
}

export function Topbar({ user, onLogout }: TopbarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isMobileNavOpen = useAppSelector((state) => state.ui.isMobileNavOpen);
  const profilePath = getProfilePath(user.role);

  return (
    <header className="flex h-[72px] items-center gap-2 border-b border-border bg-surface px-4 sm:gap-4 sm:px-6">
      <button
        type="button"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-text-secondary hover:bg-background lg:hidden"
        aria-label={isMobileNavOpen ? 'Close navigation' : 'Open navigation'}
        aria-controls="mobile-sidebar"
        aria-expanded={isMobileNavOpen}
        onClick={() => dispatch(setMobileNavOpen(!isMobileNavOpen))}
      >
        <Menu className="h-5 w-5" />
      </button>

      <Link
        to={getHomePath(user.role)}
        aria-label="StayOps dashboard"
        className="inline-flex shrink-0 items-center rounded-xl"
      >
        <Logo />
      </Link>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <Dropdown
          items={[
            {
              id: 'profile',
              label: 'Profile',
              icon: <UserCircle className="h-4 w-4" />,
              onSelect: () => navigate(profilePath),
            },
            {
              id: 'logout',
              label: 'Logout',
              icon: <LogOut className="h-4 w-4" />,
              danger: true,
              onSelect: onLogout,
            },
          ]}
          trigger={
            <div className="flex cursor-pointer items-center gap-3 rounded-xl px-1.5 py-1 hover:bg-background">
              <Avatar name={user.name} initials={user.initials} />
              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-text">{user.name}</p>
                <p className="typo-muted">{user.roleLabel}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
            </div>
          }
        />
      </div>
    </header>
  );
}

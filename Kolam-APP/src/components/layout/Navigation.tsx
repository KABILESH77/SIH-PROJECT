import React, { memo, useMemo, useCallback, useState } from 'react';
import { Button } from '../ui/button';
import { useAccessibility } from '../context/AccessibilityContext';
import { supabaseAuth } from '../../services/supabase';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '../ui/dropdown-menu';
import { 
  ScanLine, 
  Grid3X3, 
  BookOpen, 
  Languages, 
  Palette, 
  Accessibility, 
  User,
  UserCircle,
  GraduationCap,
  Menu,
  LogOut,
  ChevronDown,
  PenTool,
  Camera,
  Home,
  Wand2
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Navigation: React.FC<NavigationProps> = memo(({ currentPage, onPageChange }) => {
  const { translations, settings } = useAccessibility();
  const currentLang = translations[settings.language] || translations['en'];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = useMemo(() => [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'scan', label: currentLang.navigation?.scan || 'Scan & Infer', icon: ScanLine },
    { id: 'recreator', label: 'Kolam Recreator', icon: Wand2 },
    { id: 'trace', label: 'Trace', icon: PenTool },
    { id: 'ar-kolam', label: 'AR Kolam', icon: Camera },
    { id: 'courses', label: 'Courses', icon: GraduationCap },
    { id: 'metadata', label: currentLang.navigation?.metadata || 'Cultural Data', icon: Palette },
  ], [currentLang]);

  // Nested generator categories
  const kolamGenerators = useMemo(() => [
    { id: 'sikku-kolam-generator', label: 'Sikku Kolam' },
    { id: 'kolam-pattern-generator', label: 'Pulli Kolam' },
  ], []);

  const mugguGenerators = useMemo(() => [
    { id: 'hridaya-generator', label: 'Hridaya' },
    { id: 'muggu-other-types', label: 'Other Types' },
  ], []);

  const rangoliGenerators = useMemo(() => [
    { id: 'aipan-generator', label: 'Aipan' },
    { id: 'jothi-kolam', label: 'Jothi Chita' },
    { id: 'aripan-kolam', label: 'Aripan' },
    { id: 'alpona-generator', label: 'Alpona' },
    { id: 'mandala-generator', label: 'Mandala Art' },
    { id: 'chowkpurana-generator', label: 'Chowkpurana' },
  ], []);

  const rangavalliGenerators = useMemo(() => [
    { id: 'snake-rangavalli', label: 'Snake Rangavalli' },
    { id: 'rangavalli-v1', label: 'Rangavalli V1' },
  ], []);

  // All generator IDs for active state check
  const allGeneratorIds = useMemo(() => [
    ...kolamGenerators.map(g => g.id),
    ...mugguGenerators.map(g => g.id),
    ...rangoliGenerators.map(g => g.id),
    ...rangavalliGenerators.map(g => g.id),
  ], [kolamGenerators, mugguGenerators, rangoliGenerators, rangavalliGenerators]);

  const handleHomeClick = useCallback(() => {
    onPageChange('dashboard');
  }, [onPageChange]);

  const handleLogout = useCallback(async () => {
    try {
      // Sign out from Supabase
      await supabaseAuth.signOut();
      
      // Clear all authentication data from localStorage
      localStorage.removeItem('kolamToken');
      localStorage.removeItem('kolamUsername');
      localStorage.removeItem('kolamUserId');
      localStorage.removeItem('kolamRole');
      
      // Redirect to login page
      window.history.pushState({}, '', '/login');
      toast.success('Logged out successfully');
      onPageChange('login');
    } catch (error) {
      toast.error('Failed to logout');
    }
  }, [onPageChange]);

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50" style={{ color: '#1f2937' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center items-center h-20">
          {/* Logo - Clickable for Home - Left Aligned */}
          <button 
            onClick={handleHomeClick}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity duration-200 flex-shrink-0"
            style={{ marginRight: '40px' }}
            aria-label="Go to homepage"
          >
            <img 
              src="/assets/kolamist-square-logo.jpg" 
              alt="Kolamist Logo" 
              className="h-14 w-14 object-contain rounded"
            />
            <span className="text-2xl font-bold text-gray-800 whitespace-nowrap">Kolamist</span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-4" style={{ color: '#1f2937' }}>
            {/* Home Button */}
            <Button
              key="dashboard"
              variant={currentPage === 'dashboard' ? "default" : "ghost"}
              size="sm"
              onClick={() => onPageChange('dashboard')}
              className="flex items-center space-x-2 rounded-xl px-3 py-2"
              style={currentPage === 'dashboard' ? { color: '#ffffff' } : { color: '#1f2937' }}
            >
              <Home className="w-4 h-4" />
              <span className="hidden lg:block">Home</span>
            </Button>

            {/* Generators Dropdown - Right after Dashboard */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={allGeneratorIds.includes(currentPage) ? "default" : "ghost"}
                  size="sm"
                  className="flex items-center space-x-2 rounded-xl px-3 py-2"
                  style={allGeneratorIds.includes(currentPage) ? { color: '#ffffff' } : { color: '#1f2937' }}
                >
                  <Grid3X3 className="w-4 h-4" />
                  <span className="hidden lg:block">Recreators</span>
                  <ChevronDown className="w-3 h-3 hidden lg:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-gray-200 shadow-lg rounded-xl">
                {/* Kolam Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                    Kolam
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                    {kolamGenerators.map((item) => (
                      <DropdownMenuItem
                        key={item.id}
                        onClick={() => onPageChange(item.id)}
                        className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                        style={{ color: '#1f2937' }}
                      >
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Muggu Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                    Muggu
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                    {mugguGenerators.map((item) => (
                      <DropdownMenuItem
                        key={item.id}
                        onClick={() => onPageChange(item.id)}
                        className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                        style={{ color: '#1f2937' }}
                      >
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Rangoli Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                    Rangoli
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                    {rangoliGenerators.map((item) => (
                      <DropdownMenuItem
                        key={item.id}
                        onClick={() => onPageChange(item.id)}
                        className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                        style={{ color: '#1f2937' }}
                      >
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Rangavalli Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                    Rangavalli
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                    {rangavalliGenerators.map((item) => (
                      <DropdownMenuItem
                        key={item.id}
                        onClick={() => onPageChange(item.id)}
                        className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                        style={{ color: '#1f2937' }}
                      >
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Other nav items (Courses, Scan, Trace, etc.) */}
            {navItems.slice(1).map((item) => {
              const IconComponent = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={currentPage === item.id ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onPageChange(item.id)}
                  className="flex items-center space-x-2 rounded-xl px-3 py-2"
                  style={currentPage === item.id ? { color: '#ffffff' } : { color: '#1f2937' }}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="hidden lg:block">{item.label}</span>
                </Button>
              );
            })}

            {/* Profile Icon */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentPage === 'profile' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => onPageChange('profile')}
                  className="flex items-center space-x-2 rounded-xl px-3 py-2"
                  style={currentPage === 'profile' ? { color: '#ffffff' } : { color: '#1f2937' }}  
                >
                  <UserCircle className="w-4 h-4" />
                  <span className="hidden lg:block">Profile</span>
                </Button>
              </TooltipTrigger>
              
            </Tooltip>

            {/* Logout Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-2 rounded-xl px-3 py-2 hover:text-destructive"
              title="Sign Out"
              style={{ color: '#6b7280' }}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:block">Sign Out</span>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button 
              variant="ghost" 
              size="sm" 
              aria-label="Open mobile menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ color: '#1f2937' }}
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-border mt-2 pt-4" style={{ color: '#1f2937' }}>
            {/* Home Button */}
            <div className="mb-2">
              <Button
                key="dashboard"
                variant={currentPage === 'dashboard' ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  onPageChange('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center space-y-1 h-auto py-2 rounded-xl"
                style={currentPage === 'dashboard' ? { color: '#ffffff' } : { color: '#1f2937' }}
              >
                <Home className="w-4 h-4 mr-2" />
                <span className="text-xs">Home</span>
              </Button>
            </div>
            
            {/* Mobile Generators Dropdown - Right after Dashboard */}
            <div className="mb-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={allGeneratorIds.includes(currentPage) ? "default" : "ghost"}
                    size="sm"
                    className="w-full flex items-center justify-between rounded-xl"
                    style={allGeneratorIds.includes(currentPage) ? { color: '#ffffff' } : { color: '#1f2937' }}
                  >
                    <div className="flex items-center space-x-2">
                      <Grid3X3 className="w-4 h-4" />
                      <span className="text-xs">Recreators</span>
                    </div>
                    <ChevronDown className="w-3 h-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-full bg-white border border-gray-200 shadow-lg rounded-xl">
                  {/* Kolam Submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                      Kolam
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                      {kolamGenerators.map((item) => (
                        <DropdownMenuItem
                          key={item.id}
                          onClick={() => {
                            onPageChange(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                          style={{ color: '#1f2937' }}
                        >
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* Muggu Submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                      Muggu
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                      {mugguGenerators.map((item) => (
                        <DropdownMenuItem
                          key={item.id}
                          onClick={() => {
                            onPageChange(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                          style={{ color: '#1f2937' }}
                        >
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* Rangoli Submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                      Rangoli
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                      {rangoliGenerators.map((item) => (
                        <DropdownMenuItem
                          key={item.id}
                          onClick={() => {
                            onPageChange(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                          style={{ color: '#1f2937' }}
                        >
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* Rangavalli Submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors" style={{ color: '#1f2937' }}>
                      Rangavalli
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                      {rangavalliGenerators.map((item) => (
                        <DropdownMenuItem
                          key={item.id}
                          onClick={() => {
                            onPageChange(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className="cursor-pointer rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                          style={{ color: '#1f2937' }}
                        >
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Other nav items (Courses, Scan, Trace, etc.) */}
            <div className="grid grid-cols-3 gap-2">
              {navItems.slice(1, 4).map((item) => {
                const IconComponent = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentPage === item.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => {
                      onPageChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className="flex flex-col items-center space-y-1 h-auto py-2 rounded-xl"
                    style={currentPage === item.id ? { color: '#ffffff' } : { color: '#1f2937' }}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span className="text-xs">{item.label.split(' ')[0]}</span>
                  </Button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {navItems.slice(4).map((item) => {
                const IconComponent = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentPage === item.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => {
                      onPageChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className="flex flex-col items-center space-y-1 h-auto py-2 rounded-xl"
                    style={currentPage === item.id ? { color: '#ffffff' } : { color: '#1f2937' }}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span className="text-xs">{item.label.split(' ')[0]}</span>
                  </Button>
                );
              })}
            </div>

            {/* Mobile Logout Button */}
            <div className="mt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center space-x-2 rounded-xl hover:text-destructive"
                style={{ color: '#6b7280' }}
              >
                <LogOut className="w-4 h-4" />
                <span className="text-xs">Sign Out</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
});

Navigation.displayName = 'Navigation';

export default Navigation;
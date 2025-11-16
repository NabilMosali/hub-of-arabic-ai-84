import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, Sun, Moon, Search, LogOut, User, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import logo from '@/assets/logo.png';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { language, setLanguage, t, isRTL } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user, signOut, isAdmin } = useAuth();
  const location = useLocation();

  const navigationItems = [
    { name: t('nav.home'), href: '/' },
    { 
      name: t('nav.tools'), 
      href: '/tools',
      subMenu: [
        { name: t('nav.categories'), href: '/categories' }
      ]
    },
    { name: t('nav.courses'), href: '/courses' },
    { name: t('nav.automation'), href: '/automation' },
    { name: t('nav.aiAgents'), href: '/ai-agents' },
    { 
      name: t('nav.blog'), 
      href: '/blog',
      subMenu: [
        { name: t('nav.news'), href: '/news' },
        { name: t('nav.agents'), href: '/agents' },
        { name: t('nav.models'), href: '/models' }
      ]
    },
    { 
      name: t('nav.services'), 
      href: '/services',
      subMenu: [
        { name: t('nav.join'), href: '/join' }
      ]
    },
    { 
      name: t('nav.about'), 
      href: '/about',
      subMenu: [
        { name: t('nav.gallery'), href: '/gallery' },
        { name: t('nav.videos'), href: '/videos' }
      ]
    },
    { name: t('nav.contact'), href: '/contact' },
  ];

  // Reverse navigation order for RTL
  const navigation = isRTL ? [...navigationItems].reverse() : navigationItems;

  const isActive = (path: string) => location.pathname === path;

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 rtl:space-x-reverse">
            <img src={logo} alt="AI HUB Logo" className="h-12 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex" dir={isRTL ? 'rtl' : 'ltr'}>
            <NavigationMenuList className={`space-x-2 rtl:space-x-reverse ${isRTL ? 'flex-row-reverse' : ''}`}>
              {navigation.map((item) => (
                <NavigationMenuItem key={item.href}>
                  {item.subMenu ? (
                    <div className="relative flex items-center group">
                      <NavigationMenuLink asChild>
                        <Link
                          to={item.href}
                          className={`text-sm font-medium transition-colors duration-200 hover:text-primary px-4 py-2 ${
                            isActive(item.href)
                              ? 'text-primary'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {item.name}
                        </Link>
                      </NavigationMenuLink>
                      <NavigationMenuTrigger className={`text-sm font-medium px-1 ${
                        isActive(item.href) ? 'text-primary' : 'text-muted-foreground'
                      }`}>
                        <ChevronDown className="h-4 w-4" />
                      </NavigationMenuTrigger>
                      <NavigationMenuContent className="absolute top-full left-0 mt-1">
                        <ul className="grid w-[220px] gap-1 p-4 bg-background border border-border/50 shadow-lg rounded-lg">
                          {item.subMenu.map((subItem) => (
                            <li key={subItem.href}>
                              <NavigationMenuLink asChild>
                                <Link
                                  to={subItem.href}
                                  className={`group block select-none rounded-lg px-4 py-3 leading-none no-underline outline-none transition-all duration-200 hover:bg-primary/5 hover:translate-x-1 hover:shadow-sm ${
                                    isActive(subItem.href) 
                                      ? 'bg-primary/10 text-primary border-l-2 border-primary font-medium shadow-sm' 
                                      : 'text-muted-foreground hover:text-foreground border-l-2 border-transparent'
                                  }`}
                                >
                                  <div className="text-sm font-medium leading-relaxed">{subItem.name}</div>
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </NavigationMenuContent>
                    </div>
                  ) : (
                    <NavigationMenuLink asChild>
                      <Link
                        to={item.href}
                        className={`text-sm font-medium transition-colors duration-200 hover:text-primary px-4 py-2 ${
                          isActive(item.href)
                            ? 'text-primary'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {item.name}
                      </Link>
                    </NavigationMenuLink>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            {/* Search */}
            <div className="relative hidden lg:block">
              {isSearchOpen ? (
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Input
                    placeholder={t('common.search')}
                    className="w-64"
                    autoFocus
                    onBlur={() => setIsSearchOpen(false)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSearchOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSearchOpen(true)}
                >
                  <Search className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="flex items-center space-x-1 rtl:space-x-reverse"
            >
              <Globe className="h-4 w-4" />
              <span className="text-xs font-medium">{language.toUpperCase()}</span>
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Auth Section */}
            {user ? (
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                      {t('nav.dashboard')}
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={signOut}
                  className="flex items-center space-x-1 rtl:space-x-reverse"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('nav.logout')}</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Link to="/auth">
                  <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/join">
                  <Button className="ai-button-primary hidden sm:inline-flex">
                    {t('nav.join')}
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <nav className="flex flex-col space-y-1">
              {navigation.map((item) => (
                <div key={item.href}>
                  <Link
                    to={item.href}
                    className={`px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-lg flex items-center justify-between ${
                      isActive(item.href)
                        ? 'text-primary bg-primary/10'
                        : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
                    }`}
                    onClick={() => !item.subMenu && setIsMenuOpen(false)}
                  >
                    {item.name}
                    {item.subMenu && <ChevronDown className="h-4 w-4" />}
                  </Link>
                  {item.subMenu && (
                    <div className="pr-4 rtl:pl-4 space-y-1 mt-1">
                      {item.subMenu.map((subItem) => (
                        <Link
                          key={subItem.href}
                          to={subItem.href}
                          className={`block px-4 py-2 text-sm rounded-lg transition-colors ${
                            isActive(subItem.href)
                              ? 'text-primary bg-primary/10'
                              : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
                          }`}
                          onClick={() => setIsMenuOpen(false)}
                        >
                          {subItem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="px-4 pt-3 border-t border-border space-y-2">
                {user ? (
                  <>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setIsMenuOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start">
                          <User className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                          {t('nav.dashboard')}
                        </Button>
                      </Link>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => {
                        signOut();
                        setIsMenuOpen(false);
                      }}
                      className="w-full justify-start"
                    >
                      <LogOut className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {t('nav.logout')}
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="ghost" className="w-full">
                        {t('nav.login')}
                      </Button>
                    </Link>
                    <Link to="/join" onClick={() => setIsMenuOpen(false)}>
                      <Button className="ai-button-primary w-full">
                        {t('nav.join')}
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, Sun, Moon, Search, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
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
    { name: t('nav.tools'), href: '/tools' },
    { name: t('nav.prompts'), href: '/prompts' },
    { name: isRTL ? 'مولّد الأوامر' : 'Prompt Maker', href: '/prompt-maker' },
    { name: isRTL ? 'أدوات متقدمة' : 'Pro Tools', href: '/prompt-services' },
    { name: isRTL ? 'الفيديوهات' : 'Videos', href: '/videos' },
    { name: t('nav.courses'), href: '/courses' },
    { name: isRTL ? 'حلول الأعمال' : 'Solutions', href: '/solutions' },
    { name: t('nav.blog'), href: '/blog' },
    { name: t('nav.services'), href: '/services' },
    { name: t('nav.about'), href: '/about' },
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
      <div className="container mx-auto px-3 md:px-4">
        <div className="flex h-14 md:h-16 items-center justify-between gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 rtl:space-x-reverse flex-shrink-0">
            <img src={logo} alt="AI HUB Logo" className="h-10 md:h-12 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex" dir={isRTL ? 'rtl' : 'ltr'}>
            <NavigationMenuList className={`space-x-1 lg:space-x-2 rtl:space-x-reverse ${isRTL ? 'flex-row-reverse' : ''}`}>
              {navigation.map((item) => (
                <NavigationMenuItem key={item.href}>
                  <NavigationMenuLink asChild>
                    <Link
                      to={item.href}
                      className={`text-xs lg:text-sm font-medium transition-colors duration-200 hover:text-primary px-2 lg:px-4 py-2 whitespace-nowrap ${
                        isActive(item.href)
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {item.name}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-2 md:space-x-3 rtl:space-x-reverse flex-shrink-0">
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
              className="flex items-center space-x-1 rtl:space-x-reverse px-2 md:px-3"
            >
              <Globe className="h-3.5 w-3.5 md:h-4 md:w-4" />
              <span className="text-xs font-medium hidden sm:inline">{language.toUpperCase()}</span>
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="px-2 md:px-3"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 md:h-4 md:w-4" />
              ) : (
                <Moon className="h-3.5 w-3.5 md:h-4 md:w-4" />
              )}
            </Button>

            {/* Auth Section */}
            {user ? (
              <div className="flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
                {isAdmin && (
                  <Link to="/control-hub-2024">
                    <Button variant="ghost" size="sm" className="hidden md:inline-flex text-xs md:text-sm px-2 md:px-4">
                      {t('nav.dashboard')}
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={signOut}
                  className="flex items-center space-x-1 rtl:space-x-reverse text-xs md:text-sm px-2 md:px-4"
                >
                  <LogOut className="h-3.5 w-3.5 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">{t('nav.logout')}</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
                <Link to="/auth">
                  <Button variant="ghost" size="sm" className="hidden md:inline-flex text-xs md:text-sm px-2 md:px-4">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/join">
                  <Button className="ai-button-primary hidden sm:inline-flex text-xs md:text-sm px-3 md:px-4 py-1.5 md:py-2">
                    {t('nav.join')}
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden px-2"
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
          <div className="md:hidden py-3 border-t border-border animate-fade-in max-h-[calc(100vh-4rem)] overflow-y-auto">
            <nav className="flex flex-col space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`px-3 py-2.5 text-sm font-medium transition-colors duration-200 rounded-lg ${
                    isActive(item.href)
                      ? 'text-primary bg-primary/10'
                      : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="px-3 pt-2 border-t border-border space-y-1.5">
                {user ? (
                  <>
                    {isAdmin && (
                      <Link to="/control-hub-2024" onClick={() => setIsMenuOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start text-sm h-9">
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
                      className="w-full justify-start text-sm h-9"
                    >
                      <LogOut className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {t('nav.logout')}
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="ghost" className="w-full text-sm h-9">
                        {t('nav.login')}
                      </Button>
                    </Link>
                    <Link to="/join" onClick={() => setIsMenuOpen(false)}>
                      <Button className="ai-button-primary w-full text-sm h-9">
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
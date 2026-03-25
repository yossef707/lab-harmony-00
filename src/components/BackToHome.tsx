import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';

export default function BackToHome() {
  const navigate = useNavigate();
  const { t } = useTheme();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => navigate('/home')}
      className="gap-2 text-muted-foreground hover:text-foreground"
    >
      <Home className="w-4 h-4" />
      {t('Home', 'الرئيسية')}
    </Button>
  );
}
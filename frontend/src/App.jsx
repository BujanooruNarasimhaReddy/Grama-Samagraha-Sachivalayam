import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { LanguageProvider } from './hooks/useLanguage';
import { LocationScopeProvider } from './hooks/useLocationScope';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <LocationScopeProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </LocationScopeProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

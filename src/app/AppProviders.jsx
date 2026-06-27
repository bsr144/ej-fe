import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';

import ErrorBoundary from './ErrorBoundary';
import { queryClient } from './queryClient';
import { theme } from './theme';

function AppProviders({ children }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default AppProviders;

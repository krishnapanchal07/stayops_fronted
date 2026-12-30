import App from '@/App';
import { store } from '@/store';
import { restoreUser } from '@/store/slices/authSlice';
import { createTheme, MantineProvider } from '@mantine/core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './index.css';

const theme = createTheme({
  primaryColor: 'indigo',
  primaryShade: 7,
  defaultRadius: 'md',
  fontFamily: 'var(--font-sans)',
  colors: {
    // Mantine's dark greys, swapped for the app's navy so inputs and popovers match.
    dark: ['#e6eaf2', '#b9c2d6', '#9ba7bd', '#66728c', '#27324a', '#1c2740', '#141c2f', '#0b1020', '#080c18', '#05070f'],
  },
});

// Dispatch once outside React effects, including in StrictMode.
void store.dispatch(restoreUser());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <MantineProvider theme={theme} defaultColorScheme="light">
          <App />
        </MantineProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);

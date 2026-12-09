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
});

// Dispatch once outside React effects, including in StrictMode.
void store.dispatch(restoreUser());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <MantineProvider theme={theme} forceColorScheme="light">
          <App />
        </MantineProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);

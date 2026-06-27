import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from "redux-persist/integration/react";
import { BrowserRouter } from 'react-router-dom'

import { store, persistor } from './redux';
import Router from './routes';
import AppProviders from './app/AppProviders';

function App() {
  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <AppProviders>
          <BrowserRouter>
            <Router />
          </BrowserRouter>
        </AppProviders>
      </PersistGate>
    </Provider>
  );
}

export default App;

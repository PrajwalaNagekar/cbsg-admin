import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import WebPushBridge from './modules/notifications/components/WebPushBridge';
import { NOTIFY_DURATION } from './utils/notify';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WebPushBridge />
        <AppRoutes />
        <ToastContainer
          position="top-right"
          autoClose={NOTIFY_DURATION}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

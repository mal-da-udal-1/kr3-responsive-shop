import {ShopProvider} from './Shop';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import './premium.css';
import App from './App.jsx';
import './theme.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><HashRouter><ShopProvider><App /></ShopProvider></HashRouter></React.StrictMode>);

import './shop.css';

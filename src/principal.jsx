import { createRoot } from 'react-dom/client';
import '@fontsource-variable/rokkitt';
import '@fontsource-variable/archivo';
import './estilos/tema.css';
import './estilos/piezas.css';
import './estilos/pantallas.css';
import App from './App.jsx';
createRoot(document.getElementById('raiz')).render(<App />);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/permanent-marker';
import './index.css';
import { GameShell } from './engine/GameShell';
import { Gallery } from './engine/Gallery';

const gallery = new URLSearchParams(window.location.search).has('gallery');

createRoot(document.getElementById('root')!).render(<StrictMode>{gallery ? <Gallery /> : <GameShell />}</StrictMode>);

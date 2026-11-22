import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock canvas-confetti for headless JSDOM testing
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

// Mock Three.js WebGLRenderer in JSDOM
vi.mock('three', async () => {
  const actual = await vi.importActual('three');
  return {
    ...actual,
    WebGLRenderer: vi.fn().mockImplementation(() => ({
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
      domElement: document.createElement('canvas'),
    })),
  };
});

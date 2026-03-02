import { vi } from 'vitest';

// Alias jest → vi pour la rétrocompatibilité avec les tests écrits pour Jest.
// Cela permet d'utiliser jest.fn(), jest.spyOn(), jest.clearAllMocks(), etc.
// sans modifier les fichiers spec existants.
(globalThis as typeof globalThis & { jest: typeof vi }).jest = vi;

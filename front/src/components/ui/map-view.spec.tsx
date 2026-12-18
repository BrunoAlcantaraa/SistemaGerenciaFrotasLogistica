import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MAP_STACKING_CLASS, MapView } from './map-view';

describe('MapView', () => {
  // Regressão: sem contexto de empilhamento próprio, os painéis do Leaflet (z-index até 1000)
  // ficavam por cima dos diálogos (z-50) nas telas com mapa.
  it('isola as camadas do Leaflet dentro do mapa', () => {
    const { container } = render(
      <MapView
        markers={[
          { id: 'v1', position: [-24.86, -54.33], label: 'A', tone: 'vehicle', title: 'ABC1D23' },
        ]}
        fitKey="v1"
        className="h-80"
      />,
    );
    const map = container.querySelector('.leaflet-container');
    expect(map?.classList.contains(MAP_STACKING_CLASS)).toBe(true);
    expect(map?.classList.contains('h-80')).toBe(true);
  });
});

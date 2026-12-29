import { describe, expect, it } from 'vitest';
import { CURATED_RESOURCES, RESOURCE_TAGS } from '../resources';

const REQUIRED_URLS = [
  'https://www.d-mat.de/wp-content/uploads/2026/09/260902_dMAT_General-Academic-Module_Preparatoy-Materials_EN.pdf',
  'https://www.d-mat.de/en/dmat-in-india/',
  'https://www.d-mat.de/en/preparation-for-the-exam/',
  'https://www.d-mat.de/wp-content/uploads/2025/01/250108_dMATInf_Preparatoy-Materials_EN.pdf',
  'https://www.d-mat.de/wp-content/uploads/2025/02/Feb2025_dMAT_BatterySc_Preparatoy-Materials_EN.pdf',
  'https://aps-india.de/dmat/',
  'https://aps-india.de/wp-content/uploads/2026/06/Leaflet_BA_Graduates_English_dMAT_June2026.pdf',
  'https://www.testas.de/en/teilnehmende/the-digital-testas/preparing-for-the-digital-testas',
  'https://www.testas.de/fileadmin/bilder/4_pdf-video/1-teilnehmende/230531_digitalertestas_preparatory_materials.pdf',
  'https://www.testas.de/en/teilnehmende/the-digital-testas/preparing-for-the-digital-testas/demo-version-tutorial-video-/-extra-preparation-for-each-module',
  'https://www.dmatgrid.com/mock-test',
  'https://leapscholar.com/exams/dmat/practice-test',
  'https://www.careerwiseedu.com/dmat-aps-mock-test',
  'https://msingermany.com/dmat/practice-test',
  'https://learning.eecglobal.com/dmat/free-practice-test/',
  'https://thinkmile.in/tools/dmat-checker',
  'https://github.com/KRISH-exe-29/Dmat/blob/main/README.md',
  'https://github.com/open-compliance-labs/dmat-exam-practice-test-germany-2026',
];

describe('Curated Resource Vault catalog', () => {
  it('contains all 18 exact verified external URLs without duplicates', () => {
    const urls = CURATED_RESOURCES.map((r) => r.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const required of REQUIRED_URLS) {
      expect(urls).toContain(required);
    }
    expect(CURATED_RESOURCES).toHaveLength(18);
  });

  it('covers all 7 required filter tags', () => {
    expect(RESOURCE_TAGS).toEqual([
      'Official',
      'PDF',
      'Video',
      'Free Mock',
      'No Login',
      'Open Source',
      'APS',
    ]);
    for (const tag of RESOURCE_TAGS) {
      expect(CURATED_RESOURCES.some((r) => r.tags.includes(tag))).toBe(true);
    }
  });
});

/* Erfundene Testdaten. Keine echten Adressen, keine echten Rollen. */
import {GAST_ADRESSE, NUTZER_ADRESSE} from './hilfen.mjs';

const gast = {userEmail: GAST_ADRESSE, userName: 'Testgast'};
const nutzer = {userEmail: NUTZER_ADRESSE, userName: 'Testnutzer'};

export const GAST_DATEN = {
  cameras: [
    {id: 'cam_g1', name: 'Mamiya 7', format: '120', note: 'Mittelformat', createdAt: '2026-01-02T10:00:00.000Z', updatedAt: '2026-01-02T10:00:00.000Z', ...gast},
    {id: 'cam_g2', name: 'Nikon FM2', format: '135', note: '', createdAt: '2026-01-03T10:00:00.000Z', updatedAt: '2026-01-03T10:00:00.000Z', ...gast},
    {id: 'cam_g3', name: 'Hasselblad 500 C/M mit Prismensucher und Motorwinder', format: '120', note: 'Leihgabe', createdAt: '2026-01-04T10:00:00.000Z', updatedAt: '2026-01-04T10:00:00.000Z', ...gast}
  ],
  lenses: [
    {id: 'lens_g1', brand: 'Mamiya', name: 'N 80mm f/4', mount: 'Mamiya 7', focalLength: '80mm', maxAperture: 'f/4', type: 'Prime', character: 'scharf', note: '', createdAt: '2026-01-05T10:00:00.000Z', updatedAt: '2026-01-05T10:00:00.000Z', ...gast},
    {id: 'lens_g2', brand: 'Nikon', name: 'Nikkor 50mm f/1.8', mount: 'Nikon F', focalLength: '50mm', maxAperture: 'f/1.8', type: 'Prime', character: '', note: '', createdAt: '2026-01-06T10:00:00.000Z', updatedAt: '2026-01-06T10:00:00.000Z', ...gast}
  ],
  cameraLenses: [
    {id: 'cam_g1_lens_g1', cameraId: 'cam_g1', lensId: 'lens_g1', ...gast},
    {id: 'cam_g2_lens_g2', cameraId: 'cam_g2', lensId: 'lens_g2', ...gast}
  ],
  rolls: [
    {id: 'roll_g1', rollCode: 'R001', filmId: 'kodak_ektar_100', filmName: 'Ektar 100', name: '26-09-14_Ektar_100_Mamiya_7', cameraId: 'cam_g1', camera: 'Mamiya 7', loadedAt: '2026-09-14', status: 'Entwickelt', format: '120', ratedIso: '100', note: '', process: 'C-41', createdAt: '2026-09-14T10:00:00.000Z', updatedAt: '2026-09-20T10:00:00.000Z', ...gast},
    {id: 'roll_g2', rollCode: 'R002', filmId: 'cinestill_800t', filmName: '800T', name: '26-10-28_800T_Nikon_FM2', cameraId: 'cam_g2', camera: 'Nikon FM2', loadedAt: '28.10.2026', status: 'Belichtet', format: '135', ratedIso: '800', note: 'Stadt bei Nacht', process: 'C-41', createdAt: '2026-10-28T10:00:00.000Z', updatedAt: '2026-10-29T10:00:00.000Z', ...gast},
    {id: 'roll_g3', rollCode: '', filmId: 'ilford_hp5_plus', filmName: 'HP5 Plus', name: '26-11-10_HP5_Plus_Nikon_FM2', cameraId: 'cam_g2', camera: 'Nikon FM2', loadedAt: '2026-11-10T00:00:00.000Z', status: 'In Kamera', format: '135', ratedIso: '800', note: 'Push +1', process: 'B&W', createdAt: '2026-11-10T10:00:00.000Z', updatedAt: '2026-11-10T10:00:00.000Z', ...gast},
    {id: 'roll_g4', rollCode: 'R004', filmId: 'kodak_portra_400', filmName: 'Portra 400', name: '26-11-24_Portra_400_Mamiya_7', cameraId: 'cam_g1', camera: 'Mamiya 7', loadedAt: '2026-11-24', status: 'In Kamera', format: '120', ratedIso: '400', note: 'Herbstlicht am See. Zweite Hälfte der Rolle für Porträts im Atelier, mit Blitz und Reflektor, Belichtung jeweils eine halbe Blende reichlicher gemessen.', process: 'C-41', createdAt: '2026-11-24T10:00:00.000Z', updatedAt: '2026-11-24T10:00:00.000Z', ...gast},
    {id: 'roll_g5', rollCode: 'R005', filmId: '', filmName: 'Kodak ColorPlus 200', name: '26-08-02_Kodak_ColorPlus_200_Hasselblad', cameraId: 'cam_g3', camera: 'Hasselblad 500 C/M mit Prismensucher und Motorwinder', loadedAt: '46236', status: 'Entwickelt', format: '120', ratedIso: '200', note: '', process: '', createdAt: '2026-08-02T10:00:00.000Z', updatedAt: '2026-08-02T10:00:00.000Z', ...gast}
  ]
};

/* In der Tabelle liegen für den Nutzer noch die Kameras von früher (vor Fundus). */
export const NUTZER_DATEN = {
  cameras: [
    {id: 'camera_1778060899413', name: 'Nikon F3', format: '135', note: '', createdAt: '2026-05-06T10:00:00.000Z', updatedAt: '2026-05-06T10:00:00.000Z', ...nutzer},
    {id: 'camera_1778060935621', name: 'Rolleiflex 2.8 F', format: '120', note: '', createdAt: '2026-05-06T10:00:00.000Z', updatedAt: '2026-05-06T10:00:00.000Z', ...nutzer}
  ],
  rolls: [
    {id: 'roll_n1', rollCode: 'R010', filmId: 'kodak_portra_400', filmName: 'Portra 400', name: '26-11-02_Portra_400_Nikon_F3', cameraId: 'camera_1778060899413', camera: 'Nikon F3', loadedAt: '2026-11-02', status: 'In Kamera', format: '135', ratedIso: '400', note: '', process: 'C-41', createdAt: '2026-11-02T10:00:00.000Z', updatedAt: '2026-11-02T10:00:00.000Z', ...nutzer},
    {id: 'roll_n2', rollCode: 'R009', filmId: 'ilford_fp4_plus', filmName: 'FP4 Plus', name: '26-10-11_FP4_Plus_Rolleiflex', cameraId: '', camera: 'Rolleiflex 2.8 F', loadedAt: '2026-10-11', status: 'Belichtet', format: '120', ratedIso: '125', note: 'Altstadt', process: 'B&W', createdAt: '2026-10-11T10:00:00.000Z', updatedAt: '2026-10-11T10:00:00.000Z', ...nutzer},
    {id: 'roll_n3', rollCode: 'R008', filmId: 'kodak_tri_x_400', filmName: 'Tri-X 400', name: '26-06-01_Tri-X_400_Nikon_FM3a', cameraId: 'nikon-fm3a', camera: 'Nikon FM3a', loadedAt: '2026-06-01', status: 'Entwickelt', format: '135', ratedIso: '400', note: '', process: 'B&W', createdAt: '2026-06-01T10:00:00.000Z', updatedAt: '2026-06-01T10:00:00.000Z', ...nutzer}
  ]
};

export function profil(email, name, accessStatus) {
  return {name, email, accessInfo: 'Testprofil', accessStatus, accessRequestedAt: '2026-11-01T08:00:00.000Z', accessCheckedAt: ''};
}

/* Fälle der Filmliste. Werte wie in data/films.json. */
export const FILMFAELLE = [
  {suche: ''}, {suche: 'warm'}, {suche: 'C-41'}, {suche: 'feines Korn'}, {suche: 'fein'}, {suche: 'portra'},
  {suche: 'Budget'}, {suche: 'teuer'}, {suche: 'B&W'}, {suche: 'kodak'}, {suche: 'xyz'}, {suche: '  Kodak  '},
  {typ: 'Color Negative'}, {typ: 'B&W'}, {typ: 'Slide'},
  {format: '135'}, {format: '120'}, {format: '4x5'}, {format: '8x10'}, {format: 'Sheet'}, {format: 'Instax'},
  {korn: 'Fein'}, {korn: 'Sichtbar'}, {korn: 'Grob'},
  {saettigung: 'Hoch'}, {saettigung: 'Natürlich'}, {saettigung: 'Monochrom'},
  {spielraum: 'Gering'}, {spielraum: 'Hoch'}, {spielraum: 'Sehr hoch'},
  {preis: 'Budget'}, {preis: 'Mittel'}, {preis: 'Premium'},
  {suche: 'kodak', korn: 'Fein'}, {suche: 'C-41', format: '120'}, {suche: 'warm', typ: 'Color Negative'},
  {typ: 'Color Negative', format: '120', korn: 'Fein'},
  {typ: 'B&W', format: 'Sheet', spielraum: 'Sehr hoch'},
  {format: '135', korn: 'Sichtbar', preis: 'Budget'},
  {typ: 'Slide', spielraum: 'Gering'},
  {format: '4x5', saettigung: 'Natürlich', preis: 'Premium'},
  {korn: 'Fein', saettigung: 'Hoch', spielraum: 'Hoch', preis: 'Budget'},
  {typ: 'B&W', korn: 'Grob'}, {typ: 'Slide', format: 'Instax'},
  {suche: 'portra', format: '120', korn: 'Fein', saettigung: 'Natürlich', spielraum: 'Hoch', preis: 'Premium'}
];

/* Ordnernamen aus Datum, Film und Kamera */
export const ORDNERNAMEN = [
  ['2026-11-30', 'Portra 400', 'Mamiya 7'],
  ['2026-01-05', 'HP5 Plus', 'Nikon F3'],
  ['30.11.2026', 'Fomapan 200', 'Rolleiflex 2.8F'],
  ['', 'Film mit Ümläut & Strasse', 'Kamera/Ost'],
  ['2026-02-03', '', ''],
  ['46236', 'Tri-X 400', 'Leica M6 (geliehen)'],
  ['26-07-04', 'Gross', 'Fu\u00df']
];

/* Fälle der Rollenliste */
export const ROLLENFAELLE = [
  {}, {sortierung: 'date'}, {sortierung: 'camera'}, {sortierung: 'film'}, {sortierung: 'format'},
  {status: 'In Kamera'}, {status: 'Belichtet'}, {status: 'Entwickelt', sortierung: 'date'},
  {suche: 'nikon'}, {suche: '2026-11'}, {suche: '24.11'}, {suche: 'push'}, {suche: 'r004'}, {suche: 'colorplus'},
  {suche: 'xyz'}, {status: 'In Kamera', suche: 'nikon'}, {suche: 'c-41', sortierung: 'film'}
];

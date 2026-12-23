/**
 * The checks of a publication of the travels across its road trips, photos, and zones, made before anything is
 * written: the whole request is refused with one violation per problem (TRAV-04). The checks of one field are in the
 * schema of libs/shared.
 */
import {
  ERROR_CODES,
  ProblemError,
  type PublishTravelsInput,
  type PublishedPhoto,
  type PublishedRoadtrip,
  type Violation,
} from '@mva/shared';

/** The codes of the articles that the travels cite. */
export function citedArticles(input: PublishTravelsInput): string[] {
  return [
    ...input.roadtrips.flatMap(roadtrip => roadtripArticles(roadtrip)),
    ...input.photos.flatMap(photo => photoArticles(photo)),
  ];
}

function roadtripArticles(roadtrip: PublishedRoadtrip): string[] {
  const vehicleArticle = roadtrip.vehicle?.article;
  return [...roadtrip.articles, ...roadtrip.products, ...(vehicleArticle ? [vehicleArticle] : [])];
}

/** TRAV-08: the articles, the product sheets, and the article of the caution of a photo. */
function photoArticles(photo: PublishedPhoto): string[] {
  return [...photo.articles, ...photo.products, ...(photo.caution ? [photo.caution.article] : [])];
}

/** `published`: the codes of the published articles among the ones cited. */
export function checkTravels(input: PublishTravelsInput, published: Set<string>): void {
  const known = {
    zones: new Set(input.zones.map(zone => zone.code)),
    roadtrips: new Set(input.roadtrips.map(roadtrip => roadtrip.code)),
    photos: new Set(input.photos.map(photo => photo.name)),
    cautions: new Set(input.photos.filter(photo => photo.caution).map(photo => photo.name)),
    published,
  };
  const violations: Violation[] = [
    ...sentTwice(
      'zones',
      'Zone',
      input.zones.map(zone => zone.code),
    ),
    ...sentTwice(
      'roadtrips',
      'Road trip',
      input.roadtrips.map(roadtrip => roadtrip.code),
    ),
    ...sentTwice(
      'roadtrips',
      'Number',
      input.roadtrips.map(roadtrip => String(roadtrip.number)),
    ),
    ...sentTwice(
      'photos',
      'Photo',
      input.photos.map(photo => photo.name),
    ),
    ...input.roadtrips.flatMap((roadtrip, index) =>
      roadtripProblems(roadtrip, known).map(message => ({ path: `roadtrips.${index}`, message })),
    ),
    ...input.photos.flatMap((photo, index) =>
      photoProblems(photo, known).map(message => ({ path: `photos.${index}`, message })),
    ),
  ];
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
}

type Known = Record<'zones' | 'roadtrips' | 'photos' | 'cautions' | 'published', Set<string>>;

function roadtripProblems(roadtrip: PublishedRoadtrip, known: Known): string[] {
  const stepPhotos = roadtrip.steps.flatMap(step => step.photos);
  return [
    ...missing(roadtrip.zones, known.zones, 'Zone', 'is not declared'),
    ...missing(roadtrip.photos, known.photos, 'Photo', 'is not sent'),
    ...missing(
      [roadtrip.cover, ...stepPhotos],
      new Set(roadtrip.photos),
      'Photo',
      'is not a photo of the road trip',
    ),
    ...missing(roadtripArticles(roadtrip), known.published, 'Article', 'is not published'),
    // TRAV-09: a photo not to reproduce is never shown with its road trip, so it can't be its cover.
    known.cautions.has(roadtrip.cover)
      ? `Photo ${roadtrip.cover} is not to reproduce: no cover.`
      : '',
  ].filter(message => message !== '');
}

function photoProblems(photo: PublishedPhoto, known: Known): string[] {
  return [
    photo.path.endsWith(`/${photo.name}.webp`)
      ? ''
      : `Path ${photo.path} is not the path of ${photo.name}.`,
    photo.roadtrip === null || known.roadtrips.has(photo.roadtrip)
      ? ''
      : `Road trip ${photo.roadtrip} is not sent.`,
    ...missing(photo.zones, known.zones, 'Zone', 'is not declared'),
    ...missing(photoArticles(photo), known.published, 'Article', 'is not published'),
  ].filter(message => message !== '');
}

function missing(codes: string[], known: Set<string>, noun: string, problem: string): string[] {
  return [...new Set(codes)]
    .filter(code => !known.has(code))
    .map(code => `${noun} ${code} ${problem}.`);
}

function sentTwice(path: string, noun: string, values: string[]): Violation[] {
  const repeated = new Set(values.filter((value, index) => values.indexOf(value) !== index));
  return [...repeated].map(value => ({ path, message: `${noun} ${value} is sent twice.` }));
}

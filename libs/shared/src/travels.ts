/**
 * The contract of the travels: the command publish-travels that the corpus sends (the road trips of the author, their
 * photos, and the zones of the map), and the queries list-roadtrips, get-roadtrip, list-photos, and get-photo that the
 * site reads (publication specification, section 7). One photo is in photos.ts.
 */
import { z } from 'zod';
import { articleItem } from './articles';
import { kebabCode } from './codes';
import { contentLanguage, pageLanguages } from './languages';
import { photoItem, publishedPhoto, travelPeriod } from './photos';
import { mediaVariants, type VariantUpload } from './media';
import { MAX_PAGE_SELECTIONS, productLinkItem, selectionItem } from './selections';

/** A zone of the map: the code of a place of the corpus and its name. */
export const mapZone = z.strictObject({
  code: kebabCode,
  name: z.string().min(1).max(100),
});
export type MapZone = z.infer<typeof mapZone>;

const roadtripStep = z.strictObject({
  place: z.string().min(1).max(200),
  content: z.string().min(1).max(5000).nullable(),
  photos: z.array(kebabCode).max(30),
});

const roadtripVehicle = z.strictObject({
  name: z.string().min(1).max(200),
  article: kebabCode.nullable(),
});

export const MAX_ROADTRIP_PHOTOS = 30;

/** DEC-334: a road trip around one, for the chevrons under its cover: its code and its title. */
const roadtripNeighbour = z.strictObject({
  code: kebabCode,
  title: z.string().min(1).max(120),
});

export const publishedRoadtrip = z.strictObject({
  code: kebabCode,
  number: z.number().int().min(1).max(10_000),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(160).nullable(),
  period: travelPeriod,
  nights: z.number().int().min(0).max(365).nullable(),
  /** The story of the author, light Markdown, in the first person. */
  story: z.string().min(1).max(50_000).nullable(),
  steps: z.array(roadtripStep).max(50),
  vehicle: roadtripVehicle.nullable(),
  zones: z.array(kebabCode).max(20),
  cover: kebabCode,
  photos: z.array(kebabCode).min(1).max(MAX_ROADTRIP_PHOTOS),
  articles: z.array(kebabCode).max(50),
  products: z.array(kebabCode).max(50),
  /** SEL-04, DEC-206: the codes of the lists of the row under the road trip. */
  selections: z.array(kebabCode).max(MAX_PAGE_SELECTIONS).default([]),
  /** DEC-334: the road trips just before and just after it by number, computed by the publication; none at an end. */
  previous: roadtripNeighbour.nullable().default(null),
  next: roadtripNeighbour.nullable().default(null),
  languages: pageLanguages,
});
export type PublishedRoadtrip = z.infer<typeof publishedRoadtrip>;

export const publishTravelsInput = z.strictObject({
  /** DEC-303: the language of the published road trips and photos. */
  language: contentLanguage,
  force: z.boolean().default(false),
  zones: z.array(mapZone).max(50),
  roadtrips: z.array(publishedRoadtrip).max(500),
  photos: z.array(publishedPhoto).max(5000),
  /** IMG-08: the variants of the photos, for their upload only. */
  variants: mediaVariants,
});
export type PublishTravelsInput = z.infer<typeof publishTravelsInput>;

export type PhotoUpload = {
  name: string;
  path: string;
  digest: string;
  uploadUrl: string;
  expiresAt: string;
};

export type PublishTravelsAnswer = {
  added: string[];
  changed: string[];
  removed: string[];
  unchanged: number;
  photoUploads: PhotoUpload[];
  /** IMG-08: the variants that the bucket lacks or holds with another digest. */
  variantUploads: VariantUpload[];
};

/** TRAV-06: a road trip without its story and its steps, with its cover photo. */
export const roadtripItem = publishedRoadtrip
  .pick({
    code: true,
    number: true,
    title: true,
    description: true,
    period: true,
    nights: true,
    vehicle: true,
    zones: true,
  })
  .extend({ cover: photoItem.nullable(), photoCount: z.number() });
export type RoadtripItem = z.infer<typeof roadtripItem>;

export const listRoadtripsAnswer = z.object({
  items: z.array(roadtripItem),
  zones: z.array(mapZone),
});
export type ListRoadtripsAnswer = z.infer<typeof listRoadtripsAnswer>;

export const getRoadtripInput = z.strictObject({ code: kebabCode, language: contentLanguage });
export type GetRoadtripInput = z.infer<typeof getRoadtripInput>;

const roadtripStepAnswer = z.object({
  place: z.string(),
  content: z.string().nullable(),
  photos: z.array(photoItem),
});

export const getRoadtripAnswer = roadtripItem.extend({
  story: z.string().nullable(),
  steps: z.array(roadtripStepAnswer),
  photos: z.array(photoItem),
  articles: z.array(articleItem),
  /** SEL-02, SEL-04: its lists, read again; none from an older backend. */
  selections: z.array(selectionItem).default([]),
  /** DEC-334: none from an older backend or publication. */
  previous: z.object({ code: z.string(), title: z.string() }).nullable().default(null),
  next: z.object({ code: z.string(), title: z.string() }).nullable().default(null),
  languages: pageLanguages,
});
export type GetRoadtripAnswer = z.infer<typeof getRoadtripAnswer>;

export const listPhotosInput = z.strictObject({
  language: contentLanguage,
  /** PHOTO-05, DEC-294: the sitemap lists the photos not to reproduce too, each on its own page. */
  isCautionIncluded: z.boolean().default(false),
});
export type ListPhotosInput = z.infer<typeof listPhotosInput>;

export const listPhotosAnswer = z.object({
  items: z.array(photoItem),
  zones: z.array(mapZone),
});
export type ListPhotosAnswer = z.infer<typeof listPhotosAnswer>;

export const getPhotoInput = z.strictObject({ name: kebabCode, language: contentLanguage });
export type GetPhotoInput = z.infer<typeof getPhotoInput>;

/** TRAV-10: the page of a photo, with what surrounds it. */
export const getPhotoAnswer = z.object({
  photo: photoItem,
  roadtrip: roadtripItem.nullable(),
  articles: z.array(articleItem),
  /** SEL-02, SEL-04: its lists, read again; none from an older backend. */
  selections: z.array(selectionItem).default([]),
  /** PHOTO-06, DEC-294: the Amazon products of its outing, with their lists read again. */
  productLinks: z.array(productLinkItem).default([]),
  /** The names of the photos before and after it in the order of shooting of its road trip. */
  previous: z.string().nullable(),
  next: z.string().nullable(),
  siblings: z.array(photoItem),
  languages: pageLanguages,
});
export type GetPhotoAnswer = z.infer<typeof getPhotoAnswer>;

/**
 * The texts of the road trips and of their photos (RTRIP-01 to GAL-05), in English (DEC-303), in the shape of the
 * French ones.
 */
import { firstSentences, type TravelMessages } from './travels.fr';

export const travelMessages: TravelMessages = {
  roadtrips: {
    title: 'Trip photos',
    metaTitle: 'Road trips in a converted car',
    description:
      "Cédric's road trips in a converted car, in mainland France: the nights, the landscapes, the stops and the gear of each trip.",
    intro:
      'My trips in a converted car, told in photos: where I went, how many nights, and what I used.',
    empty: 'The first road trips are coming soon. In the meantime, the nomadic life awaits you.',
    emptyLink: 'Read the articles on the nomadic life',
    nights: (count: number) => (count <= 1 ? `${count} night` : `${count} nights`),
  },
  roadtrip: {
    // DEC-334: the button under the cover, back to the list of the road trips.
    back: 'Back to the trip photos',
    story: 'The story',
    photos: 'The photos',
    neighbours: 'Neighbouring trips',
    fallbackDescription: (title: string, period: string) =>
      `${title}: a road trip in a converted car, ${period}, told in photos.`,
  },
  photos: {
    copyright: (author: string) => `© ${author}, My Car Camper. All rights reserved.`,
  },
  slideshow: {
    label: 'Photo slideshow',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Close the slideshow',
    previous: 'Previous photo',
    next: 'Next photo',
    page: 'See the page of the photo',
  },
  photo: {
    // DEC-334: the button under the photo, back to its road trip.
    back: 'Back to the trip',
    description: (story: string | null, alt: string, period: string) =>
      story ? firstSentences(story) : `${alt}. Photo taken in ${period}, in a converted car.`,
    period: 'Taken in',
    place: 'Place',
    vehicle: 'Converted car',
    roadtrip: 'The trip',
    previous: 'Previous photo',
    next: 'Next photo',
    neighbours: 'Photos of the trip',
    caution: (subject: string) => `⚠ Not to be reproduced: ${subject}.`,
    cautionLink: 'Read why, and what to do instead',
    products: 'The gear of the trip',
    siblings: 'The other photos of the trip',
    terms: 'Terms of use of the photos (in French)',
  },
};

/**
 * DEC-419: the scale of a size of a bed, three bands as on the author's board: too tight, fine, roomy. The band of the car
 * is the one its measured size falls in.
 */
import type { LayoutCheck, StandardLayout } from '@mva/shared';
import type { Messages } from '@/messages/fr';
import { meters } from './bed-layouts';

export type Band = { size: string; word: string; isOfCar: boolean };

/** Where « fine » starts, then where « roomy » does, in meters. */
type Limits = readonly [number, number];
const FOR_ONE: Limits = [0.6, 0.7];
const LIMITS: Partial<Record<LayoutCheck['criterion'], Limits>> = {
  length: [1.5, 1.9],
  headWidth: [1.2, 1.25],
  footWidth: [0.8, 1],
  width: FOR_ONE,
  headroom: [0.6, 0.9],
};
/** The sizes are read to the centimeter. */
const STEP = 0.01;
/** Said once in a range, « 1,50 à 1,89 m ». */
const UNIT = ' m';

/** The bands of a size, in their order; none for what is not a size. */
export function bandsOf(
  { criterion, value }: LayoutCheck,
  { layout }: Pick<StandardLayout, 'layout'>,
  messages: Messages,
): Band[] {
  const isForOne = layout === 'une-place-arriere' || layout === 'une-place-passager';
  const limits = isForOne && criterion === 'footWidth' ? FOR_ONE : LIMITS[criterion];
  if (!limits || value === null) return [];
  const [fine, roomy] = limits;
  const { scale } = messages.vehicleSizes.layouts;
  const { tight, fine: fineWord, roomy: roomyWord } = scale.words;
  const size = (length: number) => meters(length, messages);
  return [
    { size: scale.below(size(fine)), word: tight, isOfCar: value < fine },
    {
      size: scale.between(size(fine).slice(0, -UNIT.length), size(roomy - STEP)),
      word: fineWord,
      isOfCar: value >= fine && value < roomy,
    },
    { size: scale.from(size(roomy)), word: roomyWord, isOfCar: value >= roomy },
  ];
}

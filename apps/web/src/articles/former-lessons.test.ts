/** DEC-374: the address of a lesson that a sheet took over leads to that sheet. */
import { describe, expect, it } from 'vitest';
import { carOfFormerStudy, pageOfFormerNotion, sheetOfFormerLesson } from './former-lessons';

const sheets = [
  { code: 'dacia-duster-3', formerCodes: ['dacia-duster-3-en-detail', 'dacia-duster-3'] },
  { code: 'choisir-matelas', formerCodes: [] },
];

describe('the sheet of a former lesson (DEC-374)', () => {
  it('is the one that holds its code', () => {
    expect(sheetOfFormerLesson('dacia-duster-3-en-detail', sheets)).toBe('dacia-duster-3');
  });

  it('is none for a lesson of its own, even with the code of a sheet', () => {
    expect(sheetOfFormerLesson('choisir-matelas', sheets)).toBeNull();
  });
});

describe('the page of a former notion of /savoir (DEC-413)', () => {
  const products = ['bouilloire-vegena-500ml', 'dacia-duster-3'];

  it('is the sheet with its code, before the product', () => {
    expect(pageOfFormerNotion('dacia-duster-3', sheets, products)).toEqual({
      kind: 'sheet',
      code: 'dacia-duster-3',
    });
  });

  it('is the product without a sheet', () => {
    expect(pageOfFormerNotion('bouilloire-vegena-500ml', sheets, products)).toEqual({
      kind: 'product',
      code: 'bouilloire-vegena-500ml',
    });
  });

  it('is none for a code that no page carries', () => {
    expect(pageOfFormerNotion('puycelsi', sheets, products)).toBeNull();
  });
});

describe('the car of a former case study (CAR-02)', () => {
  const cars = [
    { code: 'c3-1', contentType: 'vehicle' as const },
    { code: 'citroen-c3-1', contentType: 'vehicle' as const },
    { code: 'matelas', contentType: 'guide' as const },
  ];

  it('is the longest code that ends the one of the study', () => {
    expect(carOfFormerStudy('lilian-mrc-citroen-c3-1', cars)).toBe('citroen-c3-1');
  });

  it('is none for an unknown car, or for a sheet that is not a car', () => {
    expect(carOfFormerStudy('lea-citroen-c3-11', cars)).toBeNull();
    expect(carOfFormerStudy('lea-matelas', cars)).toBeNull();
  });
});

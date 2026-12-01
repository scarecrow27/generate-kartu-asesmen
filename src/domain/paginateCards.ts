import { getOrientedPaperDimensions } from './constants';
import type {
  CardPageData,
  CardsPerPageOption,
  PaperOrientation,
  PaperSize,
  Participant,
} from '../types';

export function getCardGridConfig(
  orientation: PaperOrientation,
  cardsPerPage: 6 | 8 | 9 | 10
): { cols: number; rows: number } {
  if (orientation === 'landscape') {
    if (cardsPerPage === 6) return { cols: 3, rows: 2 };
    if (cardsPerPage === 8) return { cols: 4, rows: 2 };
    if (cardsPerPage === 9) return { cols: 3, rows: 3 };
    return { cols: 5, rows: 2 };
  }

  // Portrait
  if (cardsPerPage === 6) return { cols: 2, rows: 3 };
  if (cardsPerPage === 8) return { cols: 2, rows: 4 };
  if (cardsPerPage === 9) return { cols: 3, rows: 3 };
  return { cols: 2, rows: 5 };
}

export function getCardDimensionsMm(
  paper: PaperSize,
  cardsPerPage: 6 | 8 | 9 | 10,
  orientation: PaperOrientation = 'portrait'
): { widthMm: number; heightMm: number; cols: number; rows: number } {
  const dims = getOrientedPaperDimensions(paper, orientation);
  const areaW = dims.widthMm - 20;
  const areaH = dims.heightMm - 20;
  const gap = 4;
  const { cols, rows } = getCardGridConfig(orientation, cardsPerPage);

  const widthMm = Number(((areaW - gap * (cols - 1)) / cols).toFixed(2));
  const heightMm = Number(((areaH - gap * (rows - 1)) / rows).toFixed(2));
  return { widthMm, heightMm, cols, rows };
}

export function resolveCardsPerPage(
  option: CardsPerPageOption,
  scheduleEnabled: boolean,
  paper: PaperSize = 'A4',
  orientation: PaperOrientation = 'portrait'
): 6 | 8 | 9 | 10 {
  if (option !== 'auto') return option;
  if (scheduleEnabled) return 6;
  if (orientation === 'landscape') return 9;
  return paper === 'F4' ? 10 : 8;
}

export function paginateCards(
  participants: Participant[],
  cardsPerPageOption: CardsPerPageOption,
  scheduleEnabled: boolean,
  paper: PaperSize = 'A4',
  orientation: PaperOrientation = 'portrait'
): CardPageData[] {
  const perPage = resolveCardsPerPage(cardsPerPageOption, scheduleEnabled, paper, orientation);
  if (participants.length === 0) return [];

  const totalPages = Math.ceil(participants.length / perPage);
  const pages: CardPageData[] = [];

  for (let i = 0; i < totalPages; i++) {
    const start = i * perPage;
    pages.push({
      pageIndex: i + 1,
      totalPages,
      cards: participants.slice(start, start + perPage),
      cardsPerPage: perPage,
    });
  }

  return pages;
}

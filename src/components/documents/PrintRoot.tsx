import React from 'react';
import { getOrientedPaperDimensions } from '../../domain/constants';
import { sortParticipants } from '../../domain/groupParticipants';
import { paginateAttendance } from '../../domain/paginateAttendance';
import { getCardGridConfig, paginateCards } from '../../domain/paginateCards';
import { paginateProctorCards, paginateProctorList } from '../../domain/paginateProctors';
import { paginateSeating } from '../../domain/paginateSeating';
import type { DocumentTab, ExamConfig, Participant } from '../../types';
import { AttendanceSheet } from './AttendanceSheet';
import { ParticipantCard } from './ParticipantCard';
import { PrintPage } from './PrintPage';
import { ProctorCardsPage, ProctorListSheet } from './ProctorSheet';
import { SeatingPlanSheet } from './SeatingPlanSheet';

interface PrintRootProps {
  tab: DocumentTab;
  config: ExamConfig;
  participants: Participant[];
}

export const PrintRoot: React.FC<PrintRootProps> = ({ tab, config, participants }) => {
  const paper = config.layout.paper;
  const orientation = config.layout.orientation;
  const dims = getOrientedPaperDimensions(paper, orientation);

  const sortedForCards = sortParticipants(participants, config.layout.sortOrder);

  const cardPages =
    tab === 'cards'
      ? paginateCards(
          sortedForCards,
          config.layout.cardsPerPage,
          config.schedule.enabled,
          paper,
          orientation
        )
      : [];

  const attendancePages =
    tab === 'attendance'
      ? paginateAttendance(
          participants,
          paper,
          orientation,
          config.layout.attendanceAutoTwoColumns
        )
      : [];

  const seatingPages =
    tab === 'seating'
      ? paginateSeating(participants, paper, orientation, config.layout.seatingColumns)
      : [];

  const proctorCardPages =
    tab === 'proctors' && config.layout.proctorPrintMode === 'cards'
      ? paginateProctorCards(config.proctors, paper, orientation)
      : [];

  const proctorListPages =
    tab === 'proctors' && config.layout.proctorPrintMode === 'list'
      ? paginateProctorList(config.proctors, paper, orientation)
      : [];

  return (
    <div className="print-root" data-paper={paper} data-orientation={orientation}>
      <style>{`@page { size: ${dims.widthMm}mm ${dims.heightMm}mm; margin: 0; }`}</style>

      {tab === 'cards'
        ? cardPages.map((page) => {
            const { cols } = getCardGridConfig(orientation, page.cardsPerPage);
            return (
              <PrintPage
                key={`card-page-${page.pageIndex}`}
                paper={paper}
                orientation={orientation}
                fontPreset={config.layout.fontPreset}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${cols}, 1fr)`,
                    gap: '4mm',
                  }}
                >
                  {page.cards.map((participant) => (
                    <ParticipantCard
                      key={participant.id}
                      participant={participant}
                      config={config}
                      paper={paper}
                      orientation={orientation}
                      cardsPerPage={page.cardsPerPage}
                    />
                  ))}
                </div>
              </PrintPage>
            );
          })
        : null}

      {tab === 'attendance'
        ? attendancePages.map((page) => (
            <PrintPage
              key={`att-${page.groupKey}-${page.pageIndex}`}
              paper={paper}
              orientation={orientation}
              fontPreset={config.layout.fontPreset}
              bindingMargin={config.layout.bindingMargin}
            >
              <AttendanceSheet page={page} config={config} />
            </PrintPage>
          ))
        : null}

      {tab === 'seating'
        ? seatingPages.map((page) => (
            <PrintPage
              key={`seat-${page.groupKey}-${page.pageIndex}`}
              paper={paper}
              orientation={orientation}
              fontPreset={config.layout.fontPreset}
            >
              <SeatingPlanSheet page={page} config={config} />
            </PrintPage>
          ))
        : null}

      {tab === 'proctors' && config.layout.proctorPrintMode === 'cards'
        ? proctorCardPages.map((page) => (
            <PrintPage
              key={`proctor-card-${page.pageIndex}`}
              paper={paper}
              orientation={orientation}
              fontPreset={config.layout.fontPreset}
            >
              <ProctorCardsPage page={page} config={config} />
            </PrintPage>
          ))
        : null}

      {tab === 'proctors' && config.layout.proctorPrintMode === 'list'
        ? proctorListPages.map((page) => (
            <PrintPage
              key={`proctor-list-${page.pageIndex}`}
              paper={paper}
              orientation={orientation}
              fontPreset={config.layout.fontPreset}
              bindingMargin={config.layout.bindingMargin}
            >
              <ProctorListSheet page={page} config={config} />
            </PrintPage>
          ))
        : null}
    </div>
  );
};

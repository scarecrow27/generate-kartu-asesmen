import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../src/App';
import { PrintRoot } from '../../src/components/documents/PrintRoot';
import { getDefaultExamConfig } from '../../src/store/migrations';
import { useExamStore } from '../../src/store/examStore';
import type { Participant } from '../../src/types';

describe('Document Rendering & Wizard Flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useExamStore.setState({
      currentStep: 1,
      config: getDefaultExamConfig(),
      participants: [],
      validationSummary: { total: 0, valid: 0, warnings: 0, errors: 0, blockingErrors: 0 },
      hydrated: true,
    });
  });

  it('renders Kartu Peserta cards with schedule and dashed cut border', () => {
    const config = getDefaultExamConfig();
    config.school.authority = 'DINAS PENDIDIKAN';
    config.school.name = 'SMP NEGERI 1 LOA JANAN';
    config.school.address = 'Jl. Contoh No. 1';
    config.signer.name = 'Drs. Budi Santoso';
    config.signer.city = 'Tenggarong';

    const participants: Participant[] = [
      {
        id: 'p1',
        examNumber: '26-0001-001',
        fullName: 'AHMAD FAUZI',
        studentId: '0081234567',
        className: 'IX A',
        room: 'Ruang 01',
        session: '1',
      },
    ];

    render(<PrintRoot tab="cards" config={config} participants={participants} />);

    expect(screen.getByText('AHMAD FAUZI')).toBeInTheDocument();
    expect(screen.getByText('26-0001-001')).toBeInTheDocument();
    expect(screen.getByText('0081234567')).toBeInTheDocument();
    expect(screen.getByText(/KARTU PESERTA SUMATIF AKHIR SEMESTER/i)).toBeInTheDocument();
    expect(screen.getByText('Matematika')).toBeInTheDocument();
  });

  it('renders Daftar Hadir with zig-zag odd/even signature cells and recap box', () => {
    const config = getDefaultExamConfig();
    config.school.authority = 'DINAS PENDIDIKAN';
    config.school.name = 'SMP NEGERI 1 LOA JANAN';
    config.school.address = 'Jl. Contoh No. 1';

    const participants: Participant[] = [
      {
        id: 'p1',
        examNumber: '26-0001-001',
        fullName: 'AHMAD FAUZI',
        studentId: '0081234567',
        className: 'IX A',
        room: 'Ruang 01',
        session: '1',
      },
      {
        id: 'p2',
        examNumber: '26-0001-002',
        fullName: 'SITI AISYAH',
        studentId: '0081234568',
        className: 'IX A',
        room: 'Ruang 01',
        session: '1',
      },
    ];

    render(<PrintRoot tab="attendance" config={config} participants={participants} />);

    expect(screen.getByText(/DAFTAR HADIR PESERTA/i)).toBeInTheDocument();
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('Jumlah Seharusnya')).toBeInTheDocument();
    expect(screen.getByText('Halaman 1 dari 1')).toBeInTheDocument();
  });

  it('renders Denah Ruangan and Pengawas print views', () => {
    const config = getDefaultExamConfig();
    config.school.authority = 'DINAS PENDIDIKAN';
    config.school.name = 'SMP NEGERI 1 LOA JANAN';
    config.school.address = 'Jl. Contoh No. 1';
    config.proctors = [
      {
        id: 'pr1',
        name: 'Siti Aminah, S.Pd.',
        nip: '19850101',
        room: 'Ruang 01',
        session: '1',
        role: 'Pengawas Ruang',
      },
    ];

    const participants: Participant[] = [
      {
        id: 'p1',
        examNumber: '26-0001-001',
        fullName: 'AHMAD FAUZI',
        studentId: '0081234567',
        className: 'IX A',
        room: 'Ruang 01',
        session: '1',
      },
    ];

    const { unmount } = render(
      <PrintRoot tab="seating" config={config} participants={participants} />
    );
    expect(screen.getByText(/DENAH TEMPAT DUDUK PESERTA/i)).toBeInTheDocument();
    expect(screen.getByText('Meja 01')).toBeInTheDocument();
    expect(screen.getByText(/Siti Aminah, S.Pd./)).toBeInTheDocument();
    unmount();

    render(<PrintRoot tab="proctors" config={config} participants={participants} />);
    expect(screen.getByText(/KARTU TANDA PENGAWAS/i)).toBeInTheDocument();
    expect(screen.getByText('Siti Aminah, S.Pd.')).toBeInTheDocument();
  });

  it('renders 2-column 1-page Daftar Hadir when participants exceed 1-column capacity', () => {
    const config = getDefaultExamConfig();
    config.school.authority = 'DINAS PENDIDIKAN';
    config.school.name = 'SMP NEGERI 1 LOA JANAN';
    config.school.address = 'Jl. Contoh No. 1';

    const participants: Participant[] = Array.from({ length: 28 }, (_, i) => ({
      id: `p-${i + 1}`,
      examNumber: `26-0001-${String(i + 1).padStart(3, '0')}`,
      fullName: `SISWA KE-${i + 1}`,
      studentId: `00812340${String(i + 1).padStart(2, '0')}`,
      className: 'IX A',
      room: 'Ruang 01',
      session: '1',
    }));

    const { container } = render(
      <PrintRoot tab="attendance" config={config} participants={participants} />
    );

    expect(container.querySelectorAll('.print-page')).toHaveLength(1);
    expect(screen.getByText('SISWA KE-1')).toBeInTheDocument();
    expect(screen.getByText('SISWA KE-28')).toBeInTheDocument();
    expect(screen.getByText('Halaman 1 dari 1')).toBeInTheDocument();
  });

  it('validates Step 1 before proceeding and advances to Step 2 when valid', () => {
    render(<App />);

    // Try clicking next while required fields are empty
    fireEvent.click(screen.getByRole('button', { name: /Lanjut ke Jadwal/i }));
    expect(screen.getByText(/Nama Pemda\/Dinas\/Yayasan minimal 3 karakter/i)).toBeInTheDocument();

    // Fill required Step 1 fields
    fireEvent.change(screen.getByLabelText(/Pemda \/ Dinas \/ Yayasan/i), {
      target: { value: 'DINAS PENDIDIKAN KUTAI KARTANEGARA' },
    });
    fireEvent.change(screen.getByLabelText(/Nama Sekolah/i), {
      target: { value: 'SMP NEGERI 1 LOA JANAN' },
    });
    fireEvent.change(screen.getByLabelText(/Alamat Lengkap/i), {
      target: { value: 'Jl. Contoh No. 1, Kec. Loa Janan' },
    });
    fireEvent.change(screen.getByLabelText(/Nama Lengkap & Gelar/i), {
      target: { value: 'Drs. H. Budi Santoso, M.Pd.' },
    });
    fireEvent.change(screen.getByLabelText(/Kota \/ Kabupaten/i), {
      target: { value: 'Tenggarong' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Lanjut ke Jadwal/i }));
    expect(screen.getByText(/Jadwal Ujian Ringkas di Kartu Peserta/i)).toBeInTheDocument();
  });
});

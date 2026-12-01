import React from 'react';
import { Building2 } from 'lucide-react';
import { useExamStore } from '../../store/examStore';
import { ImageUploader } from '../upload/ImageUploader';
import { TextField } from './fields/TextField';

interface SchoolFormProps {
  errors: Record<string, string>;
}

export const SchoolForm: React.FC<SchoolFormProps> = ({ errors }) => {
  const school = useExamStore((s) => s.config.school);
  const updateSchool = useExamStore((s) => s.updateSchool);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Building2 className="w-5 h-5 text-blue-600" />
        <div>
          <h2 className="text-base font-bold text-slate-900">Identitas &amp; Kop Sekolah</h2>
          <p className="text-xs text-slate-500">
            Ditampilkan di bagian atas Kartu Peserta dan Daftar Hadir.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <TextField
            id="school-authority"
            label="Pemda / Dinas / Yayasan (Baris Atas Kop)"
            value={school.authority}
            onChange={(authority) => updateSchool({ authority })}
            required
            maxLength={100}
            placeholder="Contoh: PEMERINTAH KABUPATEN KUTAI KARTANEGARA / DINAS PENDIDIKAN"
            error={errors['school.authority']}
          />
        </div>

        <TextField
          id="school-name"
          label="Nama Sekolah"
          value={school.name}
          onChange={(name) => updateSchool({ name })}
          required
          maxLength={100}
          placeholder="Contoh: SMP NEGERI 1 LOA JANAN"
          error={errors['school.name']}
        />

        <TextField
          id="school-npsn"
          label="NPSN"
          value={school.npsn}
          onChange={(npsn) => updateSchool({ npsn })}
          maxLength={8}
          placeholder="8 digit angka (opsional)"
          helperText="Kosongkan jika tidak ingin dicantumkan."
          error={errors['school.npsn']}
        />

        <div className="md:col-span-2">
          <TextField
            id="school-address"
            label="Alamat Lengkap"
            value={school.address}
            onChange={(address) => updateSchool({ address })}
            required
            maxLength={200}
            placeholder="Contoh: Jl. Contoh No. 1, Kec. Loa Janan"
            error={errors['school.address']}
          />
        </div>

        <div className="md:col-span-2">
          <TextField
            id="school-contact"
            label="Kontak / Website"
            value={school.contact}
            onChange={(contact) => updateSchool({ contact })}
            maxLength={120}
            placeholder="Contoh: Telp. (0541) 000000 · www.sekolah.sch.id"
            error={errors['school.contact']}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
        <ImageUploader
          kind="leftLogo"
          value={school.leftLogo}
          onChange={(leftLogo) => updateSchool({ leftLogo })}
        />
        <ImageUploader
          kind="rightLogo"
          value={school.rightLogo}
          onChange={(rightLogo) => updateSchool({ rightLogo })}
        />
      </div>
    </section>
  );
};

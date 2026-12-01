import React from 'react';
import { PenTool } from 'lucide-react';
import { useExamStore } from '../../store/examStore';
import { SignatureEditor } from '../upload/SignatureEditor';
import { DateField } from './fields/DateField';
import { TextField } from './fields/TextField';

interface SignerFormProps {
  errors: Record<string, string>;
}

export const SignerForm: React.FC<SignerFormProps> = ({ errors }) => {
  const signer = useExamStore((s) => s.config.signer);
  const updateSigner = useExamStore((s) => s.updateSigner);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <PenTool className="w-5 h-5 text-blue-600" />
        <div>
          <h2 className="text-base font-bold text-slate-900">Pengesahan Kepala Sekolah</h2>
          <p className="text-xs text-slate-500">
            Data penandatangan, tanggal penetapan, tanda tangan digital, dan stempel opsional.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextField
          id="signer-title"
          label="Jabatan Penandatangan"
          required
          value={signer.title}
          onChange={(title) => updateSigner({ title })}
          maxLength={50}
          placeholder="Kepala Sekolah"
          error={errors['signer.title']}
        />

        <TextField
          id="signer-name"
          label="Nama Lengkap & Gelar"
          required
          value={signer.name}
          onChange={(name) => updateSigner({ name })}
          maxLength={80}
          placeholder="Contoh: Drs. H. Budi Santoso, M.Pd."
          error={errors['signer.name']}
        />

        <TextField
          id="signer-nip"
          label="NIP / NIY"
          value={signer.nip}
          onChange={(nip) => updateSigner({ nip })}
          maxLength={25}
          placeholder="Contoh: 19750101 200003 1 001 (opsional)"
          helperText="Kosongkan jika tidak ingin menampilkan baris NIP/NIY."
          error={errors['signer.nip']}
        />

        <TextField
          id="signer-city"
          label="Kota / Kabupaten"
          required
          value={signer.city}
          onChange={(city) => updateSigner({ city })}
          maxLength={60}
          placeholder="Contoh: Tenggarong"
          error={errors['signer.city']}
        />

        <DateField
          id="signer-date"
          label="Tanggal Penetapan"
          required
          value={signer.date}
          onChange={(date) => updateSigner({ date })}
          error={errors['signer.date']}
        />
      </div>

      <SignatureEditor />
    </section>
  );
};

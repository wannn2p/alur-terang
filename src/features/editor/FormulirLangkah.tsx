import { useId, useRef, useState } from "react";
import type { Alasan, Arah, Jenis } from "../../domain/sunting.ts";
import { teksFormulir as t } from "../../i18n/id.ts";
import type { Draf } from "./draf.ts";

export type Opsi = { id: string; label: string };

type Props = {
  judul: string;
  awal: Draf;
  idSendiri: string | null;
  opsi: Opsi[];
  onSimpan: (draf: Draf) => Alasan | null;
  onBatal: () => void;
};

const DAFTAR_JENIS: Jenis[] = ["mulai", "langkah", "pertanyaan", "selesai"];
const ARAH: Record<Jenis, Arah[]> = {
  mulai: ["lanjut"],
  langkah: ["lanjut"],
  pertanyaan: ["ya", "tidak"],
  selesai: [],
};

export function FormulirLangkah({ judul, awal, idSendiri, opsi, onSimpan, onBatal }: Props) {
  const [draf, setDraf] = useState(awal);
  const [galat, setGalat] = useState<Alasan | null>(null);
  const inputTeks = useRef<HTMLInputElement>(null);
  const id = useId();
  const galatTeks = galat === "teks-tidak-valid";

  return (
    <form
      aria-labelledby={`${id}-judul`}
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const alasan = onSimpan(draf);
        setGalat(alasan);
        if (alasan === "teks-tidak-valid") inputTeks.current?.focus();
      }}
    >
      <h3 id={`${id}-judul`} className="font-semibold">
        {judul}
      </h3>

      <fieldset>
        <legend>{t.jenis}</legend>
        {DAFTAR_JENIS.map((jenis) => (
          <label key={jenis} className="flex min-h-11 items-center gap-2">
            <input type="radio" name={`${id}-jenis`} checked={draf.jenis === jenis} onChange={() => setDraf({ ...draf, jenis })} />
            {t.namaJenis[jenis]}
          </label>
        ))}
      </fieldset>

      <div>
        <label htmlFor={`${id}-teks`} className="block">
          {t.teks}
        </label>
        <input
          ref={inputTeks}
          id={`${id}-teks`}
          className="min-h-11 w-full rounded border px-2"
          value={draf.teks}
          maxLength={120}
          aria-required="true"
          aria-invalid={galatTeks}
          aria-describedby={galatTeks ? `${id}-galat ${id}-hitung` : `${id}-hitung`}
          onChange={(e) => setDraf({ ...draf, teks: e.target.value })}
        />
        <p id={`${id}-hitung`}>{draf.teks.length}/120 karakter</p>
      </div>

      {ARAH[draf.jenis].map((arah) => {
        const pilihan = opsi.filter((o) => o.id !== idSendiri || o.id === draf[arah]);
        const putus = draf[arah] !== "" && !opsi.some((o) => o.id === draf[arah]);
        return (
          <div key={arah}>
            <label htmlFor={`${id}-${arah}`} className="block">
              {t.namaArah[arah]}
            </label>
            <select id={`${id}-${arah}`} className="min-h-11 w-full rounded border px-2" value={draf[arah]} onChange={(e) => setDraf({ ...draf, [arah]: e.target.value })}>
              <option value="">{t.belumDipilih}</option>
              {putus && <option value={draf[arah]}>{t.dihapus}</option>}
              {pilihan.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        );
      })}

      {galat && (
        <p id={`${id}-galat`} role="alert">
          {t.galat[galat]}
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" className="min-h-11 rounded border px-4">
          {t.simpan}
        </button>
        <button type="button" className="min-h-11 rounded border px-4" onClick={onBatal}>
          {t.batal}
        </button>
      </div>
    </form>
  );
}

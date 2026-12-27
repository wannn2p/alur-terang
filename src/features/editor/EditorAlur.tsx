import { useEffect, useRef, useState } from "react";
import type { Alur } from "../../domain/alur.ts";
import { nomorkan } from "../../domain/nomorkan.ts";
import { teksEditor as t, teksFormulir } from "../../i18n/id.ts";
import { DRAF_KOSONG, drafDari, simpanDraf, type Draf } from "./draf.ts";
import { FormulirLangkah } from "./FormulirLangkah.tsx";

const ALUR_KOSONG: Alur = { versi: 1, judul: "Alur baru", langkah: [] };
const TOMBOL = "min-h-11 rounded border px-4";

export function EditorAlur() {
  const [alur, setAlur] = useState(ALUR_KOSONG);
  const [sunting, setSunting] = useState<{ id: string | null } | null>(null);
  const [pengumuman, setPengumuman] = useState("");
  const wadah = useRef<HTMLDivElement>(null);
  const wadahFormulir = useRef<HTMLDivElement>(null);
  const tujuanFokus = useRef<string | null>(null);

  const daftar = nomorkan(alur);
  const opsi = daftar.map((b) => ({ id: b.langkah.id, label: `${b.nomor}. ${b.langkah.teks}` }));
  const diubah = daftar.find((b) => b.langkah.id === sunting?.id);
  const adaMulai = alur.langkah.some((l) => l.jenis === "mulai");

  useEffect(() => {
    wadahFormulir.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
  }, [sunting]);

  useEffect(() => {
    if (tujuanFokus.current === null) return;
    const semua = wadah.current?.querySelectorAll<HTMLElement>("[data-fokus]") ?? [];
    Array.from(semua)
      .find((el) => el.dataset.fokus === tujuanFokus.current)
      ?.focus();
    tujuanFokus.current = null;
  });

  function buka(id: string | null) {
    setPengumuman("");
    setSunting({ id });
  }

  function simpan(draf: Draf) {
    const idLama = sunting?.id ?? null;
    const hasil = simpanDraf(alur, idLama, draf);
    if (!hasil.ok) return hasil.alasan;
    setAlur(hasil.alur);
    setSunting(null);
    setPengumuman(idLama === null ? t.ditambahkan : t.diperbarui);
    tujuanFokus.current = `baris:${hasil.id}`;
    return null;
  }

  function batal() {
    tujuanFokus.current = sunting?.id ? `ubah:${sunting.id}` : "tambah";
    setSunting(null);
  }

  return (
    <div ref={wadah} className="space-y-4 p-4">
      <h2 className="text-lg font-semibold">{t.daftar}</h2>

      {daftar.length === 0 ? (
        <p>{t.kosong}</p>
      ) : (
        <ul className="space-y-2">
          {daftar.map(({ nomor, langkah, terhubung }) => (
            <li key={langkah.id} data-fokus={`baris:${langkah.id}`} tabIndex={-1} className="flex items-center justify-between gap-2">
              <span className="min-w-0 break-words">
                {nomor}. {teksFormulir.namaJenis[langkah.jenis]}: {langkah.teks}
                {!terhubung && <span className="block text-sm">{t.belumTerhubung}</span>}
              </span>
              <button type="button" data-fokus={`ubah:${langkah.id}`} aria-label={t.labelUbah(nomor, langkah.teks)} className={TOMBOL} onClick={() => buka(langkah.id)}>
                {t.ubah}
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" data-fokus="tambah" className={TOMBOL} onClick={() => buka(null)}>
        {t.tambah}
      </button>

      {sunting && (
        <div ref={wadahFormulir}>
          <FormulirLangkah
            key={sunting.id ?? "baru"}
            judul={diubah ? t.ubahJudul(diubah.nomor) : t.tambahJudul}
            awal={diubah ? drafDari(diubah.langkah) : { ...DRAF_KOSONG, jenis: adaMulai ? "langkah" : "mulai" }}
            idSendiri={sunting.id}
            opsi={opsi}
            onSimpan={simpan}
            onBatal={batal}
          />
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {pengumuman}
      </p>
    </div>
  );
}

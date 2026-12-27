import { useEffect, useRef, useState } from "react";
import type { Alur } from "../../domain/alur.ts";
import { nomorkan } from "../../domain/nomorkan.ts";
import { hapusLangkah, perujuk } from "../../domain/sunting.ts";
import { teksEditor as t, teksFormulir } from "../../i18n/id.ts";
import { DRAF_KOSONG, drafDari, simpanDraf, type Draf } from "./draf.ts";
import { FormulirLangkah } from "./FormulirLangkah.tsx";

const ALUR_KOSONG: Alur = { versi: 1, judul: "Alur baru", langkah: [] };
const TOMBOL = "min-h-11 rounded border px-4";

export function EditorAlur() {
  const [alur, setAlur] = useState(ALUR_KOSONG);
  const [sunting, setSunting] = useState<{ id: string | null } | null>(null);
  const [akanDihapus, setAkanDihapus] = useState<string | null>(null);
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
    setAkanDihapus(null);
    setSunting({ id });
  }

  function mintaHapus(id: string) {
    setPengumuman("");
    setSunting(null);
    setAkanDihapus(id);
  }

  function batalHapus(id: string) {
    tujuanFokus.current = `hapus:${id}`;
    setAkanDihapus(null);
  }

  function hapus(id: string) {
    const hasil = hapusLangkah(alur, id);
    if (!hasil.ok) return;
    const posisi = daftar.findIndex((b) => b.langkah.id === id);
    const tetangga = daftar[posisi + 1] ?? daftar[posisi - 1];
    tujuanFokus.current = tetangga ? `baris:${tetangga.langkah.id}` : "tambah";
    setAlur(hasil.alur);
    setAkanDihapus(null);
    setPengumuman(t.dihapus);
  }

  function pesanRujukan(id: string) {
    const rujukan = perujuk(alur, id).map(({ langkahId, arah }) => t.rujukan(daftar.find((b) => b.langkah.id === langkahId)!.nomor, teksFormulir.namaArah[arah]));
    return rujukan.length === 0 ? t.takDirujuk : t.dirujuk(rujukan.join(", "));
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
            <li key={langkah.id} data-fokus={`baris:${langkah.id}`} tabIndex={-1}>
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 wrap-break-word">
                  {nomor}. {teksFormulir.namaJenis[langkah.jenis]}: {langkah.teks}
                  {!terhubung && <span className="block text-sm">{t.belumTerhubung}</span>}
                </span>
                <span className="flex gap-2">
                  <button type="button" data-fokus={`ubah:${langkah.id}`} aria-label={t.labelUbah(nomor, langkah.teks)} className={TOMBOL} onClick={() => buka(langkah.id)}>
                    {t.ubah}
                  </button>
                  <button type="button" data-fokus={`hapus:${langkah.id}`} aria-label={t.labelHapus(nomor, langkah.teks)} className={TOMBOL} onClick={() => mintaHapus(langkah.id)}>
                    {t.hapus}
                  </button>
                </span>
              </div>
              {akanDihapus === langkah.id && (
                <div
                  role="group"
                  aria-labelledby="hapus-judul"
                  aria-describedby="hapus-pesan"
                  className="mt-2 space-y-2 rounded border p-3"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") batalHapus(langkah.id);
                  }}
                >
                  <p id="hapus-judul" className="font-semibold">
                    {t.hapusJudul(nomor, langkah.teks)}
                  </p>
                  <p id="hapus-pesan">{pesanRujukan(langkah.id)}</p>
                  <div className="flex gap-2">
                    <button type="button" autoFocus className={TOMBOL} onClick={() => batalHapus(langkah.id)}>
                      {teksFormulir.batal}
                    </button>
                    <button type="button" className={TOMBOL} onClick={() => hapus(langkah.id)}>
                      {t.yaHapus}
                    </button>
                  </div>
                </div>
              )}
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

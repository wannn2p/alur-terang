import { useRef, useState } from "react";
import type { Alur } from "../../domain/alur.ts";
import { teksKepala as t } from "../../i18n/id.ts";

const TOMBOL = "min-h-11 rounded border px-4";

type Props = { alur: Alur; onUbah: (alur: Alur) => void; onMulaiBaru: () => string };

export function KepalaAlur({ alur, onUbah, onMulaiBaru }: Props) {
  const [judul, setJudul] = useState(alur.judul);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [pengumuman, setPengumuman] = useState("");
  const inputJudul = useRef<HTMLInputElement>(null);
  const tombolBaru = useRef<HTMLButtonElement>(null);
  const kosong = judul.trim() === "";

  function batal() {
    setKonfirmasi(false);
    tombolBaru.current?.focus();
  }

  function mulai() {
    setJudul(onMulaiBaru());
    setKonfirmasi(false);
    setPengumuman(t.dimulai);
    inputJudul.current?.focus();
  }

  return (
    <div className="space-y-3 px-4">
      <div>
        <label htmlFor="judul-alur" className="block">
          {t.judul}
        </label>
        <input
          ref={inputJudul}
          id="judul-alur"
          className="min-h-11 w-full rounded border px-2"
          value={judul}
          maxLength={100}
          aria-required="true"
          aria-invalid={kosong}
          aria-describedby={kosong ? "judul-galat" : undefined}
          onChange={(e) => {
            setJudul(e.target.value);
            if (e.target.value.trim() !== "") onUbah({ ...alur, judul: e.target.value });
          }}
        />
        {kosong && (
          <p id="judul-galat" role="alert">
            {t.judulKosong}
          </p>
        )}
      </div>

      <button
        ref={tombolBaru}
        type="button"
        className={TOMBOL}
        onClick={() => {
          setPengumuman("");
          setKonfirmasi(true);
        }}
      >
        {t.mulaiBaru}
      </button>

      {konfirmasi && (
        <div
          role="group"
          aria-labelledby="baru-judul"
          aria-describedby="baru-pesan"
          className="space-y-2 rounded border p-3"
          onKeyDown={(e) => {
            if (e.key === "Escape") batal();
          }}
        >
          <p id="baru-judul" className="font-semibold">
            {t.konfirmasi}
          </p>
          <p id="baru-pesan">{t.peringatan}</p>
          <div className="flex gap-2">
            <button type="button" autoFocus className={TOMBOL} onClick={batal}>
              {t.batal}
            </button>
            <button type="button" className={TOMBOL} onClick={mulai}>
              {t.yaMulai}
            </button>
          </div>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {pengumuman}
      </p>
    </div>
  );
}

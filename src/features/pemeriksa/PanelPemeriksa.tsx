import { useId } from "react";
import type { Alur } from "../../domain/alur.ts";
import { nomorkan } from "../../domain/nomorkan.ts";
import { periksa, type Temuan } from "../../domain/periksa.ts";
import { teksPemeriksa as t } from "../../i18n/id.ts";

const URUTAN_TINGKAT: Record<Temuan["tingkat"], number> = {
  galat: 0,
  peringatan: 1,
  info: 2,
};

export function PanelPemeriksa({ alur }: { alur: Alur }) {
  const judulId = useId();
  const temuan = [...periksa(alur)].sort((a, b) => URUTAN_TINGKAT[a.tingkat] - URUTAN_TINGKAT[b.tingkat]);
  const nomorDariId = new Map(nomorkan(alur).map((b) => [b.langkah.id, b.nomor]));

  return (
    <section aria-labelledby={judulId} className="space-y-4 p-4">
      <h2 id={judulId} className="text-lg font-semibold">
        {t.judul}
      </h2>

      <p role="status">{temuan.length === 0 ? t.kosong : t.ringkasan(temuan.length)}</p>

      {temuan.length > 0 && (
        <ul className="space-y-2">
          {temuan.map((item, indeks) => {
            const nomor = item.langkahId ? nomorDariId.get(item.langkahId) : undefined;
            return (
              <li key={`${item.kode}-${item.langkahId ?? "alur"}-${indeks}`}>
                {nomor !== undefined && <span className="font-semibold">{t.langkah(nomor)}: </span>}
                <span className="font-semibold">{t.tingkat[item.tingkat]}</span>
                {" — "}
                {item.pesan}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

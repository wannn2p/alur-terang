import { useId } from "react";
import type { Alur } from "../../domain/alur.ts";
import { nomorkan } from "../../domain/nomorkan.ts";
import { teksEditor, teksVersi } from "../../i18n/id.ts";

export function VersiTeks({ alur }: { alur: Alur }) {
  const judulId = useId();
  const daftar = nomorkan(alur);
  const terhubung = daftar.filter((item) => item.terhubung);
  const belumTerhubung = daftar.filter((item) => !item.terhubung);

  return (
    <section aria-labelledby={judulId} className="space-y-4 p-4">
      <h2 id={judulId} className="text-lg font-semibold">
        {teksVersi.judul}
      </h2>

      {daftar.length === 0 ? (
        <p>{teksVersi.kosong}</p>
      ) : (
        <>
          {terhubung.length > 0 && (
            <ol className="list-decimal space-y-1 pl-6">
              {terhubung.map((item) => (
                <li key={item.langkah.id}>{item.kalimat}</li>
              ))}
            </ol>
          )}

          {belumTerhubung.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">{teksEditor.belumTerhubung}</h3>
              <ol start={belumTerhubung[0].nomor} className="list-decimal space-y-1 pl-6">
                {belumTerhubung.map((item) => (
                  <li key={item.langkah.id}>{item.kalimat}</li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}
    </section>
  );
}

import { useState } from "react";
import type { Alur } from "./domain/alur.ts";
import { DiagramAlur } from "./features/diagram/DiagramAlur.tsx";
import { EditorAlur } from "./features/editor/EditorAlur.tsx";
import { KepalaAlur } from "./features/editor/KepalaAlur.tsx";
import { PanelPemeriksa } from "./features/pemeriksa/PanelPemeriksa.tsx";
import { ALUR_KOSONG, muat, simpan } from "./features/simpan/simpanan.ts";
import { VersiTeks } from "./features/teks/VersiTeks.tsx";
import { teksEditor, teksSimpan } from "./i18n/id.ts";

function App() {
  const [awal] = useState(() => muat());
  const [alur, setAlur] = useState(awal.alur);
  const [galat, setGalat] = useState(awal.galat);
  const [urutanAlur, setUrutanAlur] = useState(0);

  function ubah(baru: Alur) {
    setAlur(baru);
    setGalat(simpan(baru) ? null : "gagal-simpan");
  }

  function mulaiBaru() {
    ubah(ALUR_KOSONG);
    setUrutanAlur((n) => n + 1);
    return ALUR_KOSONG.judul;
  }

  return (
    <main>
      <a
        href="#diagram-alur"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:border focus:bg-white focus:px-4 focus:py-2"
      >
        {teksEditor.lompatDiagram}
      </a>
      <h1 className="p-4 text-2xl font-bold">{teksEditor.judulAplikasi}</h1>
      {galat && (
        <p role="alert" className="mx-4 rounded border p-3">
          {teksSimpan[galat]}
        </p>
      )}
      <KepalaAlur alur={alur} onUbah={ubah} onMulaiBaru={mulaiBaru} />
      <EditorAlur key={urutanAlur} alur={alur} onUbah={ubah} />
      <PanelPemeriksa alur={alur} />
      <div id="diagram-alur" tabIndex={-1}>
        <DiagramAlur alur={alur} />
      </div>
      <VersiTeks alur={alur} />
    </main>
  );
}

export default App;

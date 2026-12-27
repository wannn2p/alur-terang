import { useState } from "react";
import type { Alur } from "./domain/alur.ts";
import { DiagramAlur } from "./features/diagram/DiagramAlur.tsx";
import { EditorAlur } from "./features/editor/EditorAlur.tsx";
import { muat, simpan } from "./features/simpan/simpanan.ts";
import { teksEditor, teksSimpan } from "./i18n/id.ts";

function App() {
  const [awal] = useState(() => muat());
  const [alur, setAlur] = useState(awal.alur);
  const [galat, setGalat] = useState(awal.galat);

  function ubah(baru: Alur) {
    setAlur(baru);
    setGalat(simpan(baru) ? null : "gagal-simpan");
  }

  return (
    <main>
      <h1 className="p-4 text-2xl font-bold">{teksEditor.judulAplikasi}</h1>
      {galat && (
        <p role="alert" className="mx-4 rounded border p-3">
          {teksSimpan[galat]}
        </p>
      )}
      <EditorAlur alur={alur} onUbah={ubah} />
      <DiagramAlur alur={alur} />
    </main>
  );
}

export default App;

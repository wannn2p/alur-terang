import { useState } from "react";
import type { Alur } from "./domain/alur.ts";
import { DiagramAlur } from "./features/diagram/DiagramAlur.tsx";
import { EditorAlur } from "./features/editor/EditorAlur.tsx";
import { teksEditor } from "./i18n/id.ts";

const ALUR_KOSONG: Alur = { versi: 1, judul: "Alur baru", langkah: [] };

function App() {
  const [alur, setAlur] = useState(ALUR_KOSONG);

  return (
    <main>
      <h1 className="p-4 text-2xl font-bold">{teksEditor.judulAplikasi}</h1>
      <EditorAlur alur={alur} onUbah={setAlur} />
      <DiagramAlur alur={alur} />
    </main>
  );
}

export default App;

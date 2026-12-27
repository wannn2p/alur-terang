import { DiagramAlur } from "./features/diagram/DiagramAlur";
import { EditorAlur } from "./features/editor/EditorAlur.tsx";
import { teksEditor } from "./i18n/id.ts";

function App() {
  return (
    <main>
      <h1 className="p-4 text-2xl font-bold">{teksEditor.judulAplikasi}</h1>
      <EditorAlur />
      <DiagramAlur />
    </main>
  );
}

export default App;

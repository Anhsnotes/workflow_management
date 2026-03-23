import CodeMirror from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function MermaidEditor({ value, onChange }: Props) {
  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-4 py-2 border-b border-gray-200 bg-gray-50 shrink-0">
        Mermaid Code
      </h3>
      <div className="flex-1 overflow-hidden">
        <CodeMirror
          value={value}
          height="100%"
          extensions={[markdown()]}
          onChange={onChange}
          className="h-full text-sm"
          basicSetup={{
            lineNumbers: true,
            foldGutter: false,
            highlightActiveLine: true,
          }}
        />
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import MermaidEditor from "../components/MermaidEditor";
import MermaidPreview from "../components/MermaidPreview";
import GraphView from "../components/GraphView";
import type { Workflow } from "../types/workflow";
import { createWorkflow, getWorkflow, updateWorkflow } from "../api/workflows";

const DEFAULT_CODE = `graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process A]
    B -->|No| D[Process B]
    C --> E[End]
    D --> E`;

export default function WorkflowEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === "new";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState(DEFAULT_CODE);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [activeTab, setActiveTab] = useState<"preview" | "components">(
    "preview",
  );

  useEffect(() => {
    if (!isNew && id) {
      setLoading(true);
      getWorkflow(id)
        .then((w) => {
          setName(w.name);
          setDescription(w.description ?? "");
          setCode(w.mermaid_code);
          setWorkflow(w);
        })
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const handleSave = useCallback(async () => {
    if (!name.trim()) return alert("Please enter a workflow name.");
    setSaving(true);
    setSaveError(null);
    try {
      let saved: Workflow;
      if (isNew) {
        saved = await createWorkflow({
          name,
          description: description || undefined,
          mermaid_code: code,
        });
        navigate(`/workflows/${saved.id}`, { replace: true });
      } else {
        saved = await updateWorkflow(id!, {
          name,
          description: description || undefined,
          mermaid_code: code,
        });
      }
      setWorkflow(saved);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save workflow.";
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  }, [name, description, code, isNew, id, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col">
      {/* Header bar */}
      <div className="flex items-center gap-4 mb-4 shrink-0">
        <Link
          to="/"
          className="text-gray-400 hover:text-gray-600 transition"
          title="Back to list"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <input
          type="text"
          placeholder="Workflow name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="text-lg font-semibold bg-transparent border-b-2 border-transparent focus:border-indigo-500 outline-none px-1 py-0.5 flex-1 text-gray-900 placeholder-gray-300"
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="text-sm bg-transparent border-b border-transparent focus:border-gray-300 outline-none px-1 py-0.5 w-64 text-gray-500 placeholder-gray-300"
        />
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm text-sm font-medium"
        >
          {saving ? "Saving..." : isNew ? "Create" : "Save"}
        </button>
      </div>

      {saveError && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center justify-between shrink-0">
          <span>Save failed: {saveError}</span>
          <button
            onClick={() => setSaveError(null)}
            className="text-red-400 hover:text-red-600 ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main split view */}
      <div className="flex-1 grid grid-cols-2 gap-4 min-h-0">
        {/* Left: Code Editor */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <MermaidEditor value={code} onChange={setCode} />
        </div>

        {/* Right: Preview / Components tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <div className="flex border-b border-gray-200 shrink-0">
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-4 py-2 text-sm font-medium transition ${
                activeTab === "preview"
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab("components")}
              className={`px-4 py-2 text-sm font-medium transition ${
                activeTab === "components"
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Parsed Components
              {workflow && (
                <span className="ml-1.5 text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">
                  {workflow.nodes.length}N / {workflow.edges.length}E
                </span>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-auto">
            {activeTab === "preview" ? (
              <MermaidPreview code={code} />
            ) : (
              <div className="p-4">
                {workflow ? (
                  <GraphView
                    nodes={workflow.nodes}
                    edges={workflow.edges}
                  />
                ) : (
                  <p className="text-gray-400 text-sm italic">
                    Save the workflow first to see parsed nodes and edges.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { WorkflowListItem } from "../types/workflow";
import { deleteWorkflow, listWorkflows } from "../api/workflows";

export default function WorkflowList() {
  const [workflows, setWorkflows] = useState<WorkflowListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setWorkflows(await listWorkflows());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete workflow "${name}"?`)) return;
    await deleteWorkflow(id);
    await load();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (workflows.length === 0) {
    return (
      <div className="text-center py-20">
        <svg
          className="mx-auto h-12 w-12 text-gray-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
          />
        </svg>
        <h3 className="mt-3 text-lg font-medium text-gray-900">
          No workflows yet
        </h3>
        <p className="mt-1 text-gray-500">
          Create your first workflow to get started.
        </p>
        <Link
          to="/workflows/new"
          className="mt-4 inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          + New Workflow
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
              Name
            </th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
              Description
            </th>
            <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
              Nodes
            </th>
            <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
              Edges
            </th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
              Updated
            </th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {workflows.map((w) => (
            <tr key={w.id} className="hover:bg-gray-50 transition">
              <td className="px-4 py-3">
                <Link
                  to={`/workflows/${w.id}`}
                  className="text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {w.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-gray-500 text-sm max-w-xs truncate">
                {w.description || "--"}
              </td>
              <td className="px-4 py-3 text-center text-sm text-gray-700">
                {w.node_count}
              </td>
              <td className="px-4 py-3 text-center text-sm text-gray-700">
                {w.edge_count}
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {new Date(w.updated_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => handleDelete(w.id, w.name)}
                  className="text-red-500 hover:text-red-700 text-sm transition"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

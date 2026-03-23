import { Link } from "react-router-dom";
import WorkflowList from "../components/WorkflowList";

export default function WorkflowListPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
          <p className="text-gray-500 mt-1">
            Manage and analyze your workflow diagrams.
          </p>
        </div>
        <Link
          to="/workflows/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-sm"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Workflow
        </Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <WorkflowList />
      </div>
    </div>
  );
}

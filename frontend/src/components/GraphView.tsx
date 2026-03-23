import type { WorkflowNode, WorkflowEdge } from "../types/workflow";

interface Props {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export default function GraphView({ nodes, edges }: Props) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">
          Nodes ({nodes.length})
        </h4>
        {nodes.length === 0 ? (
          <p className="text-gray-400 text-sm italic">
            Save a workflow to see parsed nodes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Node ID
                  </th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Label
                  </th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Shape
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {nodes.map((node) => (
                  <tr key={node.id} className="hover:bg-blue-50/50">
                    <td className="px-3 py-2 font-mono text-xs text-gray-800">
                      {node.node_id}
                    </td>
                    <td className="px-3 py-2 text-gray-700">{node.label}</td>
                    <td className="px-3 py-2">
                      <span className="inline-block bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full">
                        {node.shape}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">
          Edges ({edges.length})
        </h4>
        {edges.length === 0 ? (
          <p className="text-gray-400 text-sm italic">
            Save a workflow to see parsed edges.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Source
                  </th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Target
                  </th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Label
                  </th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">
                    Type
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {edges.map((edge) => {
                  const src = nodeMap.get(edge.source_node_id);
                  const tgt = nodeMap.get(edge.target_node_id);
                  return (
                    <tr key={edge.id} className="hover:bg-blue-50/50">
                      <td className="px-3 py-2 font-mono text-xs text-gray-800">
                        {src?.node_id ?? "?"}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-gray-800">
                        {tgt?.node_id ?? "?"}
                      </td>
                      <td className="px-3 py-2 text-gray-700">
                        {edge.label ?? (
                          <span className="text-gray-300">--</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <span className="inline-block bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full">
                          {edge.edge_type}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

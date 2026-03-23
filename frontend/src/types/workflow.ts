export interface WorkflowNode {
  id: string;
  workflow_id: string;
  node_id: string;
  label: string;
  shape: string;
  created_at: string;
}

export interface WorkflowEdge {
  id: string;
  workflow_id: string;
  source_node_id: string;
  target_node_id: string;
  label: string | null;
  edge_type: string;
  created_at: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string | null;
  mermaid_code: string;
  created_at: string;
  updated_at: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowListItem {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  node_count: number;
  edge_count: number;
}

export interface WorkflowCreate {
  name: string;
  description?: string;
  mermaid_code: string;
}

export interface WorkflowUpdate {
  name?: string;
  description?: string;
  mermaid_code?: string;
}

import axios from "axios";
import type {
  Workflow,
  WorkflowCreate,
  WorkflowListItem,
  WorkflowUpdate,
} from "../types/workflow";

const api = axios.create({ baseURL: "/api" });

export async function listWorkflows(): Promise<WorkflowListItem[]> {
  const { data } = await api.get<WorkflowListItem[]>("/workflows");
  return data;
}

export async function getWorkflow(id: string): Promise<Workflow> {
  const { data } = await api.get<Workflow>(`/workflows/${id}`);
  return data;
}

export async function createWorkflow(
  payload: WorkflowCreate,
): Promise<Workflow> {
  const { data } = await api.post<Workflow>("/workflows", payload);
  return data;
}

export async function updateWorkflow(
  id: string,
  payload: WorkflowUpdate,
): Promise<Workflow> {
  const { data } = await api.put<Workflow>(`/workflows/${id}`, payload);
  return data;
}

export async function deleteWorkflow(id: string): Promise<void> {
  await api.delete(`/workflows/${id}`);
}

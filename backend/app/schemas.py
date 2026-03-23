from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel


class WorkflowCreate(BaseModel):
    name: str
    description: Optional[str] = None
    mermaid_code: str


class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    mermaid_code: Optional[str] = None


class NodeResponse(BaseModel):
    id: UUID
    workflow_id: UUID
    node_id: str
    label: str
    shape: str
    created_at: datetime

    model_config = {"from_attributes": True}


class EdgeResponse(BaseModel):
    id: UUID
    workflow_id: UUID
    source_node_id: UUID
    target_node_id: UUID
    label: Optional[str]
    edge_type: str
    created_at: datetime

    model_config = {"from_attributes": True}


class WorkflowResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    mermaid_code: str
    created_at: datetime
    updated_at: datetime
    nodes: List[NodeResponse] = []
    edges: List[EdgeResponse] = []

    model_config = {"from_attributes": True}


class WorkflowListResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    created_at: datetime
    updated_at: datetime
    node_count: int = 0
    edge_count: int = 0

    model_config = {"from_attributes": True}

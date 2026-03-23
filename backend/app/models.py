from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import DateTime, ForeignKey, String, Text, Uuid
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Workflow(Base):
    __tablename__ = "workflows"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    mermaid_code: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    nodes: Mapped[List[Node]] = relationship(
        back_populates="workflow", cascade="all, delete-orphan"
    )
    edges: Mapped[List[Edge]] = relationship(
        back_populates="workflow", cascade="all, delete-orphan"
    )


class Node(Base):
    __tablename__ = "nodes"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    workflow_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("workflows.id", ondelete="CASCADE")
    )
    node_id: Mapped[str] = mapped_column(String(255))
    label: Mapped[str] = mapped_column(Text)
    shape: Mapped[str] = mapped_column(String(50), default="rectangle")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    workflow: Mapped[Workflow] = relationship(back_populates="nodes")
    source_edges: Mapped[List[Edge]] = relationship(
        back_populates="source_node", foreign_keys="Edge.source_node_id"
    )
    target_edges: Mapped[List[Edge]] = relationship(
        back_populates="target_node", foreign_keys="Edge.target_node_id"
    )


class Edge(Base):
    __tablename__ = "edges"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    workflow_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("workflows.id", ondelete="CASCADE")
    )
    source_node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE")
    )
    target_node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE")
    )
    label: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    edge_type: Mapped[str] = mapped_column(String(50), default="arrow")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    workflow: Mapped[Workflow] = relationship(back_populates="edges")
    source_node: Mapped[Node] = relationship(
        back_populates="source_edges", foreign_keys=[source_node_id]
    )
    target_node: Mapped[Node] = relationship(
        back_populates="target_edges", foreign_keys=[target_node_id]
    )

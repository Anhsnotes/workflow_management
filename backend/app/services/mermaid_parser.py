"""
Parse Mermaid flowchart syntax into structured nodes and edges.

Supports:
  - Direction declarations: graph TD, graph LR, flowchart TB, etc.
  - Node shapes: A[rect], B(rounded), C{diamond}, D((circle)),
                 E([stadium]), F[[subroutine]], G[(cylinder)], H>flag]
  - Edge types: -->, ---, -.->,-.->, ==>, ~~~
  - Edge labels: -->|label|, -- label -->, -. label .->
  - Chained edges: A --> B --> C
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

SHAPE_PATTERNS: list[tuple[str, str, str]] = [
    # (open_delim, close_delim, shape_name) -- order matters (longest first)
    ("([", "])", "stadium"),
    ("[[", "]]", "subroutine"),
    ("[(", ")]", "cylinder"),
    ("((", "))", "circle"),
    ("{{", "}}", "hexagon"),
    ("{", "}", "diamond"),
    ("[/", "/]", "parallelogram"),
    ("[\\", "\\]", "parallelogram_alt"),
    ("(", ")", "rounded"),
    (">", "]", "flag"),
    ("[", "]", "rectangle"),
]

EDGE_REGEX = re.compile(
    r"""
    (\w+)                            # source node id
    \s*
    (?:
      (-->|---)                      # simple arrow / line
      |(-\.->|-\.-)                  # dotted arrow / line
      |(==>|===)                     # thick arrow / line
      |(~~~)                         # invisible link
      |(-{2,}\s*[^-|>].*?\s*-{2,}>) # -- text --> style label
      |(-\..*?\.-?>)                 # -. text .-> style label
      |(={2,}\s*.*?\s*={2,}>)        # == text ==> style label
      |(-->\|[^|]*\|)               # -->|label| style
      |(---\|[^|]*\|)               # ---|label| style
      |(-\.->\|[^|]*\|)             # -.->|label| style
      |(==>\|[^|]*\|)               # ==>|label| style
    )
    \s*
    (\w+)                            # target node id
    """,
    re.VERBOSE,
)


@dataclass
class ParsedNode:
    node_id: str
    label: str
    shape: str = "rectangle"


@dataclass
class ParsedEdge:
    source: str
    target: str
    label: str | None = None
    edge_type: str = "arrow"


@dataclass
class ParseResult:
    nodes: list[ParsedNode] = field(default_factory=list)
    edges: list[ParsedEdge] = field(default_factory=list)


def _extract_node_def(token: str) -> ParsedNode | None:
    """Try to parse a single token like 'A[Label text]' into a ParsedNode."""
    for open_d, close_d, shape in SHAPE_PATTERNS:
        idx = token.find(open_d)
        if idx == -1:
            continue
        node_id = token[:idx]
        if not node_id or not re.match(r"^\w+$", node_id):
            continue
        end_idx = token.rfind(close_d)
        if end_idx == -1 or end_idx <= idx:
            continue
        label = token[idx + len(open_d) : end_idx].strip()
        if not label:
            label = node_id
        return ParsedNode(node_id=node_id, label=label, shape=shape)
    if re.match(r"^\w+$", token):
        return ParsedNode(node_id=token, label=token, shape="rectangle")
    return None


def _classify_edge(arrow: str) -> str:
    if "==" in arrow:
        return "thick"
    if "-." in arrow or ".>" in arrow:
        return "dotted"
    if "~~" in arrow:
        return "invisible"
    if "---" in arrow:
        return "line"
    return "arrow"


def _extract_edge_label(arrow: str) -> str | None:
    pipe_match = re.search(r"\|([^|]*)\|", arrow)
    if pipe_match:
        return pipe_match.group(1).strip() or None
    inline = re.search(r"--\s+(.+?)\s+-->", arrow)
    if inline:
        return inline.group(1).strip() or None
    dotted_inline = re.search(r"-\.\s*(.+?)\s*\.->", arrow)
    if dotted_inline:
        return dotted_inline.group(1).strip() or None
    thick_inline = re.search(r"==\s*(.+?)\s*==>", arrow)
    if thick_inline:
        return thick_inline.group(1).strip() or None
    return None


def parse_mermaid(code: str) -> ParseResult:
    """Parse a Mermaid flowchart string into nodes and edges."""
    result = ParseResult()
    seen_nodes: dict[str, ParsedNode] = {}

    lines = code.strip().splitlines()
    content_lines: list[str] = []

    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("%%"):
            continue
        if re.match(r"^(graph|flowchart)\s+(TD|TB|BT|RL|LR)\s*$", stripped, re.I):
            continue
        if stripped.startswith("style ") or stripped.startswith("classDef "):
            continue
        if stripped.startswith("class "):
            continue
        if stripped in ("end",):
            continue
        if re.match(r"^subgraph\s+", stripped, re.I):
            continue
        content_lines.append(stripped)

    full_content = "\n".join(content_lines)

    node_pattern = re.compile(r"(\w+)(\[{1,2}|\({1,2}|\{{1,2}|>\[?)")
    for match in node_pattern.finditer(full_content):
        start = match.start()
        token_start = match.group(0)
        remaining = full_content[start:]
        end = _find_balanced_end(remaining)
        if end is not None:
            token = remaining[:end]
            node = _extract_node_def(token)
            if node and node.node_id not in seen_nodes:
                seen_nodes[node.node_id] = node

    stripped_content = _strip_node_shapes(full_content)

    edge_pattern = re.compile(
        r"(\w+)"
        r"\s*"
        r"("
        r"-->\|[^|]*\|"
        r"|---\|[^|]*\|"
        r"|-\.->\|[^|]*\|"
        r"|==>\|[^|]*\|"
        r"|--\s+[^\-\|>].*?\s+-->"
        r"|-\.\s*.*?\s*\.->"
        r"|==\s*.*?\s*==>"
        r"|-->|---|-\.->|-\.-|==>|===|~~~"
        r")"
        r"\s*"
        r"(\w+)"
    )

    for match in edge_pattern.finditer(stripped_content):
        source_id = match.group(1)
        arrow = match.group(2)
        target_id = match.group(3)

        edge_type = _classify_edge(arrow)
        label = _extract_edge_label(arrow)

        result.edges.append(ParsedEdge(
            source=source_id,
            target=target_id,
            label=label,
            edge_type=edge_type,
        ))

        if source_id not in seen_nodes:
            seen_nodes[source_id] = ParsedNode(
                node_id=source_id, label=source_id, shape="rectangle"
            )
        if target_id not in seen_nodes:
            seen_nodes[target_id] = ParsedNode(
                node_id=target_id, label=target_id, shape="rectangle"
            )

    result.nodes = list(seen_nodes.values())
    return result


def _strip_node_shapes(text: str) -> str:
    """Replace inline node definitions like A[Label] with just the node ID A."""
    shape_re = re.compile(
        r"(\w+)"
        r"(?:"
        r"\[\[[^\]]*\]\]"
        r"|\[\([^\)]*\)\]"
        r"|\(\[[^\]]*\]\)"
        r"|\(\([^\)]*\)\)"
        r"|\{\{[^\}]*\}\}"
        r"|\([^\)]*\)"
        r"|\{[^\}]*\}"
        r"|\[[^\]]*\]"
        r"|>[^\]]*\]"
        r")"
    )
    return shape_re.sub(r"\1", text)


def _find_balanced_end(text: str) -> int | None:
    """Find end of a node token like 'A[Label]' or 'B((text))'."""
    id_match = re.match(r"\w+", text)
    if not id_match:
        return None
    pos = id_match.end()
    if pos >= len(text):
        return pos

    openers = {"[": "]", "(": ")", "{": "}", "<": ">"}
    char = text[pos] if pos < len(text) else None
    if char == ">" and pos + 1 < len(text):
        end = text.find("]", pos + 1)
        return end + 1 if end != -1 else None
    if char not in openers:
        return pos

    closer = openers[char]
    depth = 0
    i = pos
    while i < len(text):
        if text[i] == char:
            depth += 1
        elif text[i] == closer:
            depth -= 1
            if depth == 0:
                return i + 1
        elif text[i] in ("\n", ";"):
            break
        i += 1
    return None

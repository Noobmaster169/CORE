"""Cross-check CORE with the pinned SGE cockpit engine on PYTHONPATH."""
from pathlib import Path
import json
import subprocess
import sys
from engine import evidence, graph, parser

root = Path(sys.argv[1]).resolve()
nodes = parser.load_nodes(root)
assert not parser.invalid_specs(root)
assert not parser.unloaded_specs(root)
assert not graph.dependency_cycles(nodes)
project = json.loads(subprocess.check_output(
    [str(Path(__file__).resolve().parents[3] / 'core'), 'validate', '--json', '--root', str(root)]
))['data']
assert set(nodes) == {n['id'] for n in project['nodes']}
tree = graph.ownership_tree(nodes)
deps = graph.dependency_dag(nodes)
for node in project['nodes']:
    name = node['id']
    assert set(tree.successors(name)) == set(node['children'])
    assert graph.spine(nodes, name) == node['spine']
    assert set(deps.predecessors(name)) == set(node['consumers'])
    assert set(deps.successors(name)) == set(node['depends_on'])
facts = evidence.build_evidence(nodes, root)
owners = facts['owners']
for path, ids in owners.items():
    assert len(ids) == 1, (path, ids)
for a, b in facts['edges']:
    owner, provider = next(iter(owners[a])), next(iter(owners[b]))
    assert owner == provider or deps.has_edge(owner,provider), (a,b,owner,provider)
print(len(nodes),'nodes,',len(tree.edges),'ownership links,',len(deps.edges),
      'dependencies,',len(owners),'owned files,',len(facts['edges']),'detected imports')

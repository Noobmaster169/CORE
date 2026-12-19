# 008 · An outline hid the system

## Developer feedback

The developer rejected a hierarchy of article headings and a project notebook.
They asked for SGE, an actual diagram and enough detail to understand the
service without opening implementation files.

## Agent interpretation and change

I had mistaken nested explanations for containment. I replaced that input
with the [SGE contract tree](../../../SPEC.md) and [shared rules](../../../ARCHITECTURE.md).
The [system view](../../../.core/index.html) derives containment, requirements
and consumers from those contracts. Data transfers and worked cases are
additional fields in the root design. They are authored descriptions, never
inferred executions. The previous overview and prose specifications are
[archived](previous.tar.gz). Earlier formats remain readable in other projects.

## Executed checks

I used the [SGE template](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/spec-growth-engine/SPEC-TEMPLATE.md)
and ran the unmodified parser, graph and evidence modules from that revision
in a temporary directory with python-frontmatter 1.1.0 and NetworkX 3.4.2.
The first ownership comparison found five conflicting paths. Narrowing the
builder's ownership and assigning the bundled YAML reader to the contract
reader removed the conflicts.

The [comparison](check-sge.py) uses the upstream cockpit directory on
PYTHONPATH. Run `python evaluation/case-study/008/check-sge.py .` with that
environment. It compared every parent path, dependency, consumer and set
of children. CORE and SGE agreed on a disposable library example and this
project. The eleven import edges detected here were internal to an owner or
matched a declared dependency. This check cannot establish all runtime
relationships. The full SGE lifecycle and drift gates were not run.

The installed command was tested with a renamed title, a broken dependency,
a cycle, an ownership conflict and an edited output. An invalid rebuild kept
the last page. WebKit rendered the map, component detail and a mobile failure
case. The developer's assessment remains open.

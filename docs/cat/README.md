# CAT 1.0 in qti-pie

How qti-pie delivers a test whose sections select their items through an external adaptive engine, under 1EdTech
Computer Adaptive Testing (CAT) 1.0, with exactly its semantics, the way pantry holds QTI 3.0.1. This folder is the
specification qti-pie implements: no code lands from it until the operator says so, and every place where CAT is
silent, ambiguous or split between its documents is decided here, once, as a CAT reading
([readings.md](readings.md)).

## Files

| File                                     | What it holds                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [README.md](README.md)                   | Scope, roles, sources, normativity, citation conventions.                                                         |
| [readings.md](readings.md)               | Every CAT reading, each decided, by slug.                                                                          |
| [resources.md](resources.md)             | Every relation CAT adds: pantry's views, the registry's roster, the ledger's registrations and candidate sessions. |
| [laws.md](laws.md)                       | Every law over those relations, each with its source and the oracle that tests it.                                |
| [engine-seam.md](engine-seam.md)         | The six operations between qti-pie and an engine, their validation, and what each call writes.                    |
| [qti-bridge.md](qti-bridge.md)           | How an adaptive section joins QTI 3.0.1 delivery: membership, presentation, processing, results, part ends.       |
| [census.md](census.md)                   | Every class, attribute, term, operation and rule of CAT, with its section and where it lands in qti-pie.          |
| [properties.md](properties.md)           | The oracles and the property each law and each operation is tested by.                                             |
| [open-questions.md](open-questions.md)   | What the operator decides, each with its options and the default this folder assumes.                             |

## Scope

CAT 1.0 is three documents. qti-pie implements two of them:

- **The Information Model** (IM): the abstract service, its six operations, their parameter classes and data classes,
  and their status codes. Every operation, class, attribute, multiplicity and vocabulary term of it has a landing in
  [census.md](census.md).
- **The Implementation Guide** (IG): the semantics of adaptive sections in QTI, the item stage, the results reports
  each side sends, the merge of an engine's outcomes into a candidate's variables, and the processing flow. Every
  rule of it has a landing in [census.md](census.md).

The third, **the REST/JSON Binding**, is reference only. qti-pie specifies no routes, payloads, HTTP status codes, OAuth
scopes or JSON schemas: an engine reached over a wire is reached through an adapter that implements the seam
([engine-seam.md](engine-seam.md)) in IM terms, and the adapter is not specified here. Where the IG speaks in the
binding's words (a `POST`, a `404 Not Found`, a JSON property, "Array of String") this folder reads the IM concept the
words stand for: an operation, an `imsx_StatusInfo` outcome, an attribute, a multiplicity (CAT reading
`cat-binding-out-of-scope`). The IG's security section (§5) is binding: authentication is the adapter's.

The status codes of `imsx_StatusInfo` land abstractly, as the outcome of an operation: success, a warning on success,
or an incident of the session or registration ([engine-seam.md](engine-seam.md), CAT reading `cat-status`).

## Roles

The IM names two end systems: the **consumer**, the Test Delivery System that drives a candidate through a test, and
the **provider**, the CAT engine, a black box that selects items (IM §3, §4.2). qti-pie is the consumer: it registers
adaptive sections with an engine, opens a candidate session per candidate and adaptive section, presents the items each
stage names, reports results, and merges the outcomes the engine reports. The engine is the provider behind the seam:
first metis's policy, in process; a remote engine later, through an adapter. The engine's internals (selection,
stopping, scoring, the format of its section configuration, the names of its outcomes, whether it keeps state) are the
engine's and metis's, never this folder's (CAT reading `cat-roles`).

## Sources

The local copy is `~/.cache/qti-pie/cat/`, every file pinned by its SHA-256 in `~/.cache/qti-pie/cat/MANIFEST`:

| Source                                                                          | Local text                            | Status                                   |
| ------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------- |
| CAT Service Information Model 1.0, <https://www.imsglobal.org/sites/default/files/spec/cat/information_model/index.html> | `src/information-model.txt` | Candidate Final, IM dated 2021-02-01 |
| CAT 1.0 Implementation Guide, <https://www.imsglobal.org/spec/cat/v1p0/impl/>   | `src/implementation-guide.txt`        | Candidate Final Public, November 2020    |
| CAT Service REST/JSON Binding 1.0, <https://www.imsglobal.org/sites/default/files/spec/cat/rest_binding/index.html> | `src/rest-binding.txt`, `extracted/` | reference only                           |
| QTI 3.0.1 ASI Information Model                                                 | `~/.cache/qti-pie/qti301/info301.txt` | what pantry implements                   |
| QTI 3.0.1 ASI XSD, QTI 3.0 Metadata XSD                                         | `~/.cache/qti-pie/qti3/xsd/`          | what pantry implements                   |

The documents' status is no question: qti-pie follows CAT 1.0 as these documents state it (CAT reading
`cat-documents`). The IM's references name a Conformance and Certification document ([CAT, 20c]) that is not part of
the local copy; qti-pie's conformance is held by its own oracles ([properties.md](properties.md)).

## Normativity

The IM marks its conceptual model (§3) and its appendix of modeling terms (App. A) non-normative, with its diagrams
other than UML, examples and notes; everything else of it is normative (IM §1.2): its use cases (§2), its behavior
(§5), interface (§6) and data (§7) models, its rules for extending and profiling (§9) and its status codes (App. B).
Its choreography (§4.4) describes a "typical sequence". The IG marks its informative documents (§1.6.2) and its
App. A, B and C non-normative, with its authoring guidelines, diagrams, examples and notes, and is otherwise normative
(IG §1.6.3). In both, "must", "must not" and "required" bind, "should" and "recommended" state a best practice, and
"may" an option (RFC 2119, IM §1.2, IG §1.6.3). Where the two documents conflict, CAT reading `cat-documents` decides
which governs: the IM's classes and multiplicities are the data, the IG's rules are the semantics of the data, and
each conflict found is a reading of its own. QTI 3.0.1, as pantry reads it ([spec-readings.md](../spec-readings.md)),
governs everything a test holds; CAT only adds the adaptive section's selection and what follows from it.

## Citation conventions

- "IM §7.1.5.2" is a section of the Information Model; "IM App. B" its status code appendix.
- "IG §4.3.1" is a section of the Implementation Guide.
- "QTI 3.0.1 §5.3" or "QTI 3.0.1 Table 4.5.10" is a section or table of the QTI 3.0.1 ASI Information Model.
- A CAT reading is cited as CAT reading `cat-slug`, always singular and always with the word CAT before it. A reading
  of this repository's QTI register ([spec-readings.md](../spec-readings.md)) is cited by its slug, as everywhere in the
  repository. CAT readings are not yet in that register: they join it when code lands
  ([open-questions.md](open-questions.md)). In the tables of [census.md](census.md) a bare `cat-` slug is a CAT reading
  and any other bare slug a reading of the register (census.md, "Legend").
- A relation is written `Name (key fields) → value fields`; a law by its quoted name, "Staged from the pool".

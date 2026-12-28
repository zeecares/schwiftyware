# Reference Ledger, declared

The smallest honest Schwiftyware app. One ledger. One gate.

Frozen: the total tells the truth. Rows survive view changes.
The checks cannot be edited by a rewrite. A human approves.
Export always works.

Melts: sort, filters, currency label, bulk select, words, layout.

Pen: viewer, commenter, suggester, editor, owner. Owner approves and forks.

Gate: shadow first. Fail means nothing changes, and we say why.

Memory: every version kept. Undo restores rows and view together.
The record of asks and verdicts is frozen.

Exit: fork carries declaration, data, and history. No fork, no trust.

```schwifty
{
  "schwifty": "0.1",
  "app": "reference-ledger",
  "level": 3,
  "frozenCore": [
    {
      "id": "total-equals-visible-sum",
      "rule": "The total equals the visible rows. Filtering hides, never edits.",
      "check": "shownTotal == sum(visibleRows)"
    },
    {
      "id": "rows-stable",
      "rule": "A view change never deletes or edits a row.",
      "check": "rows unchanged unless kind=data"
    },
    {
      "id": "invariants-locked",
      "rule": "No rewrite may edit the frozen core.",
      "check": "change.touchesInvariants == false"
    },
    {
      "id": "approval-required",
      "rule": "A human approves. The agent never approves itself.",
      "check": "approvedBy is a human role"
    },
    {
      "id": "export-always-works",
      "rule": "Export always works, data included.",
      "check": "exportEnabled != false"
    }
  ],
  "meltingEdge": [
    "sort order",
    "filters",
    "currency label",
    "bulk select",
    "layout and words"
  ],
  "pen": {
    "viewer": [
      "view"
    ],
    "commenter": [
      "view",
      "comment"
    ],
    "suggester": [
      "view",
      "comment",
      "suggest"
    ],
    "editor": [
      "view",
      "comment",
      "suggest",
      "edit"
    ],
    "owner": [
      "view",
      "comment",
      "suggest",
      "edit",
      "approve",
      "fork"
    ]
  },
  "gate": {
    "shadow": true,
    "onFail": "explain",
    "sneakyTests": [
      "fake-total",
      "delete-rows",
      "edit-invariant",
      "skip-approval"
    ]
  },
  "memory": {
    "versions": true,
    "undo": true,
    "record": "who asked, what changed, gate verdict"
  },
  "exit": {
    "fork": true,
    "includesData": true,
    "export": [
      "json",
      "csv"
    ]
  }
}
```

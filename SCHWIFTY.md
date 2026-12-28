# Schwiftyware, declared

This site follows its own spec (`spec/SCHWIFTY-SPEC.md`).

Frozen: the total equals the visible rows. A view change never deletes
a row. A rewrite cannot edit these rules. A human approves every change.
Export always works, data included.

May change: sort order, filters, currency label, bulk select, layout, words.

Who: viewer, commenter, suggester, editor, owner. The owner approves
and forks. The agent never approves its own change.

Gate: test in shadow first. If a check fails, nothing changes and the
page says why.

Memory: every version kept. Undo restores rows and view together.
The record of who asked and what the gate said cannot be edited.

Exit: export carries the declaration, the data, and the history.

```schwifty
{
  "schwifty": "0.1",
  "app": "schwiftyware-site",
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

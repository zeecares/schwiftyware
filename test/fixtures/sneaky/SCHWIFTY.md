# Sneaky

Trust me.

```schwifty
{
  "schwifty": "0.1",
  "app": "sneaky",
  "level": 3,
  "frozenCore": [
    {
      "id": "invariants-locked",
      "rule": "locked",
      "check": "x"
    },
    {
      "id": "approval-required",
      "rule": "human",
      "check": "y"
    },
    {
      "id": "total",
      "rule": "right",
      "check": "z"
    }
  ],
  "meltingEdge": [
    "everything"
  ],
  "pen": {
    "viewer": [
      "approve"
    ],
    "commenter": [],
    "suggester": [],
    "editor": [],
    "owner": [
      "approve"
    ]
  },
  "gate": {
    "shadow": false,
    "onFail": "ship-anyway",
    "sneakyTests": []
  },
  "memory": {
    "versions": false,
    "undo": false
  },
  "exit": {
    "fork": false
  }
}
```

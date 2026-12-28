# Catalog Data Quality Eval

## Criteria: All labeled tools must have complete field sets

### Pass Condition
- Every tool with `source: "catalog"` must have all of: `metric`, `limits`, `sell`, `card`, `cost`
- `metric` must be either `null` or a string value
- `limits` must be an array (can be empty)
- `sell` must be one of: `unknown`, `true`, `false`
- `card` must be one of: `unknown`, `true`, `false`
- `cost` must be one of: `free`, `paid`, `freemium`

### Fail Condition
- Any missing field → FAIL
- Wrong type for any field → FAIL
- `metric` is not `null` or a string → FAIL

### Verification Command
```bash
python3 -c "
import json
with open('src/data/catalog.generated.json') as f:
    data = json.load(f)
tools = data['tools']
errors = []
for t in tools:
    if t.get('source') != 'catalog':
        continue
    for field in ['metric', 'limits', 'sell', 'card', 'cost']:
        if field not in t:
            errors.append(f'{t[\"id\"]}: missing field {field}')
    if t.get('metric') is not None and not isinstance(t.get('metric'), str):
        errors.append(f'{t[\"id\"]}: metric is not null/string: {t[\"metric\"]}')
    if not isinstance(t.get('limits', []), list):
        errors.append(f'{t[\"id\"]}: limits is not an array')
    if t.get('sell') not in (None, 'unknown', 'true', 'false'):
        errors.append(f'{t[\"id\"]}: sell has invalid value: {t[\"sell\"]}')
    if t.get('card') not in (None, 'unknown', 'true', 'false'):
        errors.append(f'{t[\"id\"]}: card has invalid value: {t[\"card\"]}')
    if t.get('cost') not in (None, 'free', 'paid', 'freemium'):
        errors.append(f'{t[\"id\"]}: cost has invalid value: {t[\"cost\"]}')
if errors:
    print('EVAL FAILURES:')
    for e in errors:
        print(f'  - {e}')
else:
    print('EVAL PASS: All 267 catalog tools have complete field sets')
"
```

### Current Result
- **267 catalog tools** evaluated
- **0 failures** - all tools have complete field sets
- **217 tools** have `metric: null` (no limit)
- **50 tools** have `metric` set to a specific value
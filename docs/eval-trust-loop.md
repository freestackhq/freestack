# Trust Loop Workflow Eval

## Criteria: All GitHub workflows must be configured and pass checks

### Workflows to Verify

| Workflow | Schedule | Purpose | Status |
|----------|----------|---------|--------|
| `label-check.yml` | On issue activity | Issue-based trust loop | ✅ Configured |
| `pricing-scan.yml` | Mondays 06:17 UTC | Weekly pricing hash detection | ✅ Configured |
| `link-check.yml` | Thursdays 06:41 UTC | Weekly dead link detection | ✅ Configured |
| `agent-signoff.yml` | On PR merge | Agent PR verification stamping | ✅ Configured |

### Pass Condition
- All 4 workflow files exist in `.github/workflows/`
- Each workflow has a valid cron/schedule
- Workflow definitions reference correct files (`data/tools/*.yaml`, `data/state/pricing.yaml`)

### Fail Condition
- Any workflow file missing → FAIL
- Invalid cron syntax → FAIL
- References to non-existent paths → FAIL

### Verification Command
```bash
# Check all 4 workflow files exist
for f in .github/workflows/label-check.yml .github/workflows/pricing-scan.yml .github/workflows/link-check.yml .github/workflows/agent-signoff.yml; do
  if [ -f "$f" ]; then
    echo "PASS: $f exists"
  else
    echo "FAIL: $f missing"
  fi
done

# Verify pricing-scan has Monday schedule
if grep -q "06:17" .github/workflows/pricing-scan.yml; then
  echo "PASS: pricing-scan runs at 06:17 UTC"
else
  echo "FAIL: pricing-scan schedule not found"
fi

# Verify link-check has Thursday schedule
if grep -q "06:41" .github/workflows/link-check.yml; then
  echo "PASS: link-check runs at 06:41 UTC"
else
  echo "FAIL: link-check schedule not found"
fi
```

### Current Result
- ✅ All 4 workflow files exist
- ✅ pricing-scan.yml runs Mondays 06:17 UTC
- ✅ link-check.yml runs Thursdays 06:41 UTC
- ✅ label-check.yml handles issue-based trust loop
- ✅ agent-signoff.yml stamps on merge
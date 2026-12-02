# Incident runbook

## Incorrect availability

1. Record the unit ID and time range.
2. Compare active lease rows and listing/unit status.
3. Check API request logs using the request ID.
4. Verify a lease exclusion constraint is active.
5. Correct data in a transaction, add a regression test, and invalidate cached availability.

## Duplicate application

1. Search for matching tenant/unit records.
2. Check the partial unique index.
3. Return the existing application by a client idempotency key.
4. Add or update the duplicate-submission test.

## Rent mismatch

1. Identify the lease and payment IDs.
2. Compare lease rent, schedule, and idempotency key.
3. Freeze retry processing for that key.
4. Reconcile in a transaction and emit an audit record.

## Document exposure

1. Disable document URLs and revoke object-storage access.
2. Review authorization middleware and audit logs.
3. Rotate storage credentials if exposed.
4. Restore least-privilege signed URLs and regression-test authorization.

## Failed lease workflow

1. Verify application approval state.
2. Inspect overlap checks and transaction logs.
3. Roll back partial state.
4. Resume by an idempotent workflow event and rerun the approval/lease integration test.

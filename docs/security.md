# Security notes

## Tenant isolation

Projects are scoped to `auth.uid()` by RLS. Tasks are scoped to both their
`owner_id` and a parent project owned by `auth.uid()`. The latter check prevents
an authenticated user from attaching a task to another user's project.

Before a release, verify this with two test accounts:

1. Create a project and task as User A.
2. As User B, attempt to read, update, delete, and create a task for User A's
   project ID through the UI and a direct Supabase request.
3. Each attempt must return no row or be rejected by RLS.

## Deferred rate limiting

Rate limiting is intentionally not part of the MVP infrastructure. Add it at
the edge or in server-side handlers before public launch for authentication,
project/task mutations, search, and any future AI endpoint.

## Secrets

Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are
permitted in browser-exposed environment variables. Never expose a Supabase
service-role key through `NEXT_PUBLIC_` variables or client components.

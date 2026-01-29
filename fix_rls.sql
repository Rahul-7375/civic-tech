-- Enable Update Policy for Reports
-- This policy allows authenticated users to update reports (e.g. marking them as resolved)

create policy "Authenticated users can update reports"
  on reports for update
  using ( auth.role() = 'authenticated' )
  with check ( auth.role() = 'authenticated' );

-- Optional: If you want to restrict this to only officials, you would need a way to identify them in SQL.
-- For now, letting authenticated users update is the quickest fix to "permission denied" or silent failure issues.

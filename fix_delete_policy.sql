-- POLICY TO ALLOW DELETE
-- You likely missed adding a policy that allows users to DELETE their own reports!
-- Without this, the DELETE request from the app is rejected by the database (RLS).

create policy "Users can delete their own reports"
  on reports for delete
  using ( auth.uid() = user_id );

-- Also ensuring update policy exists while we are at it
create policy "Users can update their own reports"
  on reports for update
  using ( auth.uid() = user_id );

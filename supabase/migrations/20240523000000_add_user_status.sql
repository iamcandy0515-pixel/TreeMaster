create type user_status as enum ('pending', 'approved', 'rejected');

alter table public.users
add column status user_status default 'pending';

create index users_status_idx on public.users(status);

-- Update existing users to approved to prevent lockout
update public.users set status = 'approved' where status is null;

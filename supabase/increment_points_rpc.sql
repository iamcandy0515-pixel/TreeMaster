-- 포인트를 안전하게 추가하고 레벨을 계산하는 함수
create or replace function increment_user_points(user_id_param uuid, amount_param int)
returns public.users
language plpgsql
security definer
as $$
declare
  updated_user public.users;
begin
  update public.users
  set 
    points = points + amount_param,
    -- 레벨 계산 로직: floor(newPoints / 100) + 1
    level = floor((points + amount_param) / 100) + 1
  where id = user_id_param
  returning * into updated_user;
  
  return updated_user;
end;
$$;

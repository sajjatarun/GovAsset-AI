alter table app_users add column if not exists preferred_language varchar(10) not null default 'en';

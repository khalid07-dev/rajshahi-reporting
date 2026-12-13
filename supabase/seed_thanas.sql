-- seed_thanas.sql — ১৭ থানার মাস্টার ডেটা + প্রাথমিক অস্থায়ী পাসওয়ার্ড।
-- পাসওয়ার্ড এখানে শুধু bcrypt হ্যাশ আকারে আছে; প্লেইন মান কোথাও কমিট করা হয়নি।
-- প্লেইন পাসওয়ার্ডগুলো শুধু সুপার অ্যাডমিনের কাছে (আলাদা নিরাপদ ফাইলে) দেওয়া হয়েছে।
-- কোনো নমুনা/ভুয়া রিপোর্ট ডেটা এখানে নেই।
-- চালানো: Supabase Dashboard → SQL Editor-এ পুরো ফাইল পেস্ট করে Run করুন।

insert into public.thanas (code, name) values
  ('01', 'রাজপাড়া থানা'),
  ('02', 'কাশিয়াডাঙ্গা থানা'),
  ('03', 'দামকুড়া থানা'),
  ('04', 'কর্ণহার থানা'),
  ('05', 'বোয়ালিয়া পশ্চিম থানা'),
  ('06', 'বোয়ালিয়া পূর্ব থানা'),
  ('07', 'শাহমখদুম থানা'),
  ('08', 'নওহাটা পৌরসভা/এয়ারপোর্ট'),
  ('09', 'মতিহার থানা'),
  ('10', 'কাটাখালি থানা'),
  ('11', 'পবা থানা'),
  ('12', 'শ্রমিক কল্যাণ ফেডারেশন'),
  ('13', 'রাজশাহী বিশ্ববিদ্যালয়'),
  ('14', 'পেশাজীবী থানা'),
  ('15', 'প্রকৌশল থানা'),
  ('16', 'মেডিকেল থানা'),
  ('17', 'যুব বিভাগ')
on conflict (code) do update set name = excluded.name;

insert into public.thana_accounts (thana_code, password_hash, must_change_password) values
  ('01', '$2b$10$CTCyuhuTGUu52JLPEI7YhexGgNZnZPACxSQDg4H2aorkdijPHKouG', true),
  ('02', '$2b$10$W5DYh/aHrCKBZLZpjvteVeyIDidWF6ZVEL9n1j/7zM37OL0R5qQeO', true),
  ('03', '$2b$10$qeJVBHORiY1/Chne25y/Iu1u9YVy0ACBsTbKCjzPeohW.zJiZehy6', true),
  ('04', '$2b$10$17y//uLBJHOvwssIvMJ5R.6ur1NDhBtYx6m6bP3RQV0HakdFu1x2i', true),
  ('05', '$2b$10$KyTVsn6Q2Va/zxaz2/q3tOwo/csOmUT5DXu6vShF9ZWTrtSdN571m', true),
  ('06', '$2b$10$P2iOz6hbtZsVn.9qsauK0e47gu.dy.ONzCyHhvAPcnDql2EXzxZIG', true),
  ('07', '$2b$10$CGsWziLb.4to5v0nE2kzpeHS7Yprv8Tto8h9ZDg5NX/mXz/2MmHAK', true),
  ('08', '$2b$10$4Rjiyv1LPiO.QZNhsr3c3Od7ZoyYr4AWeUXSqE28O5IwLxoE53yjS', true),
  ('09', '$2b$10$trnYgHpaDqiJgIM6uRfy5.QLvvKOl/v8SOj0yayS6o0lmgpZJx3CG', true),
  ('10', '$2b$10$cay0P9CR00.45dMI46GMhu41QEMU.S6okPKF25.YqaqljARXkvIhW', true),
  ('11', '$2b$10$Ndacu0lvnrFaYic8IjThmO76h5IgMUCIQcUMk51tmNOKi4eRw1f7i', true),
  ('12', '$2b$10$ZhuxFm6CgxOF.jaFyX01..9nAJywLt9aDSRl9jnC5a/xqEME/Aura', true),
  ('13', '$2b$10$5vU5dxzgvevpe.q8WXF7huCGw56bhr/OlFYQFuuWlx/M6ElRcp/KS', true),
  ('14', '$2b$10$8G1fO2/zoJlX8oFvZcq7gOSqY8U09DB81.kFtgWAQIWJfw8DlBwJ6', true),
  ('15', '$2b$10$m3E6hUzKx0S47e3M4.a3H.T5KsJe5h4SIrCIqefR5dx5ojkO.G/IO', true),
  ('16', '$2b$10$YmohY9sq6M2yJdHPURBnIum2e6Q.JV/vvaoZ0V5ACw6Hm479f0mLG', true),
  ('17', '$2b$10$b9PD21ewKcf/shb5z1R7luYCe4Tvt3dviqgE4M4TGO4SI5EUkVltW', true)
on conflict (thana_code) do update
  set password_hash = excluded.password_hash,
      must_change_password = true,
      updated_at = now();

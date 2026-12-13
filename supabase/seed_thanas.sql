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
  ('01', '$2b$10$AzOA9LlLHIeAYypMLFn8EOr2PC1T5mSH.etD8CiRsXWCuCTufbRKK', true),
  ('02', '$2b$10$qC01Pdx/QyLcHx.dk1HhOOI4hCiKyhwGaZxvhwzI14wbHgAyGzN7S', true),
  ('03', '$2b$10$NdwZTHFJwiLWdFFDVKD43.6JIZKU0eb4Sj/KL9qaMQMnYA2e0Km8K', true),
  ('04', '$2b$10$iNmfRnC8bNEZn0RRq/d5DOCJumUHzkosckuSfu3FZl7vhXudDeq2W', true),
  ('05', '$2b$10$wz4qmx5NR3FSHuElk62gQ.lV2.2TIpOszT6NGK90Drms45JWH.rw.', true),
  ('06', '$2b$10$w.0SBTRkVEct4FrC7Y8hKui9jT5IhEUxOT/qiLibDnh1/l/jzJmm.', true),
  ('07', '$2b$10$S8M0LXJJ5zrjWgjK0RLkMejOsa8bI/7PeT5/Oz.aX6GXAwpn.iNAm', true),
  ('08', '$2b$10$FeZnxhLS5EQjmY7HKriryeTEeMLZuTLcK1sHFrERvRLW0OPQjn5mm', true),
  ('09', '$2b$10$wbGVJjSc/4Uqw.NReWWkUOd7r54mIKorwEpyBSJc.G9JwUR86FRz.', true),
  ('10', '$2b$10$y5Rdnal86AfY6bye0DV5XOZ2/yOcObxVz97QObM.0kKy8/MWQtB2a', true),
  ('11', '$2b$10$Nck8UNry.l9pX9YtBEVguuRCADxYAQucuyacsdm/AUicXm8sKZII.', true),
  ('12', '$2b$10$4VlYFE4fY75saueg.3RKCuXn7rv.phYzMvcAkdzssd21cKugBo5x2', true),
  ('13', '$2b$10$aXDrf8IL/TssY/ImGa0HcOPG5VNjCBnVZT57AP/IE.ETvkGDsLbr.', true),
  ('14', '$2b$10$5M/PKdriwYKTu6s0HPofRe3oZRUsak9rj9IcaNPjLcxA/vcBfsHmW', true),
  ('15', '$2b$10$KD7/ymQyd5kyP0KkzVvaeuOOJ0kzFLu3BB06/6a9xqnp6i87SA4Ii', true),
  ('16', '$2b$10$KoxwvAIWYkjIFwE1YrJ3rO2CbjeU4wGsF38jkyWrMmyQgRsG8VzEu', true),
  ('17', '$2b$10$1gWIxMu4eXiAvbcWAHJTfOf9pbfk/bivnfAaBRxLMP0wIQrQaiWu6', true)
on conflict (thana_code) do update
  set password_hash = excluded.password_hash,
      must_change_password = true,
      updated_at = now();

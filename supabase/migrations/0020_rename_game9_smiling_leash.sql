-- ============================================================================
-- dogsanook-app · Rename game 9: Hide and Seek → Smiling Leash Walking
-- The brand replaced game 9 with loose-leash walking (the leash hangs in a
-- "smile" curve; the dog chooses not to pull). Update name + slug + summary,
-- and clear the old Hide-and-Seek guide content so it isn't shown under the
-- new game — a fresh guide can be written in the admin panel.
-- Runs after 0007 so it overrides the old seeded content on fresh installs too.
-- ============================================================================

update public.lessons
set slug = 'smiling-leash-walking',
    name_th = 'Smiling Leash Walking',
    summary = 'น้องเดินเที่ยว ดมกลิ่น สำรวจได้ โดยสายจูงยังหย่อนโค้งเป็นรูปยิ้ม ไม่ลากไม่ดึง เพราะน้องเลือกเองที่จะไม่ทำให้สายตึง ไม่ใช่เพราะถูกรั้ง',
    content = null
where id = 9;

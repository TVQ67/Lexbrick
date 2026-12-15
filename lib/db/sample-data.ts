/**
 * @summary Chứa câu lệnh SQL nạp dữ liệu mẫu và danh sách tài khoản mẫu cho quá trình khởi tạo cơ sở dữ liệu (seed).
 * @purpose Giúp dự án có sẵn 2 tài khoản mẫu (Admin, Student), 3 từ vựng mẫu (book, water, bridge) và dữ liệu lịch sử 7 ngày để kiểm thử ngay sau khi cài đặt.
 * @role Seed Data (SQL + Accounts)
 * @usedIn app/seed/route.ts
 * @flow `sampleAccounts` được dùng để tạo 2 tài khoản qua Better Auth -> Sau đó `sampleDataSql` chạy khối lệnh `DO $$ ... $$` chèn từ mẫu, từ đã lưu và lịch sử tra cứu 7 ngày nếu bảng còn trống.
 */

// Chuỗi SQL nạp dữ liệu mẫu (từ vựng, phiên âm, nghĩa, ví dụ, từ liên quan, từ đã lưu và lịch sử tra cứu); chỉ chạy sau khi đã tạo xong 2 tài khoản mẫu
export const sampleDataSql = `
DO $$
DECLARE
    admin_id INTEGER; -- mã của admin
    student_id INTEGER; -- mã của student
    wid INTEGER; -- mã của từ đang thêm
    did INTEGER; -- mã của nghĩa đang thêm
BEGIN
    SELECT id INTO admin_id FROM "user" WHERE email = 'admin@lexbrick.local'; -- tìm admin
    SELECT id INTO student_id FROM "user" WHERE email = 'student@lexbrick.local'; -- tìm student

    -- book: từ chung
    IF NOT EXISTS (SELECT 1 FROM words WHERE headword = 'book' AND created_by IS NULL) THEN
        INSERT INTO words (headword, created_by) VALUES ('book', NULL) RETURNING id INTO wid; -- thêm từ

        INSERT INTO pronunciations (word_id, ipa, region)
        VALUES (wid, '/bʊk/', 'US'), (wid, '/bʊk/', 'UK'); -- hai phiên âm

        INSERT INTO translations (word_id, translation)
        VALUES (wid, 'sách'), (wid, 'cuốn sách'), (wid, 'đặt trước'); -- ba nghĩa ngắn

        INSERT INTO definitions (word_id, pos_id, definition_en, definition_vi)
        VALUES (wid, (SELECT id FROM parts_of_speech WHERE name_en = 'noun'),
                'A set of printed or written pages bound together.',
                'Tập hợp các trang in hoặc viết tay được đóng lại với nhau.')
        RETURNING id INTO did; -- nghĩa danh từ
        INSERT INTO examples (definition_id, sentence_en, sentence_vi)
        VALUES (did, 'She borrowed a book from the library.', 'Cô ấy mượn một cuốn sách từ thư viện.'); -- ví dụ

        INSERT INTO definitions (word_id, pos_id, definition_en, definition_vi)
        VALUES (wid, (SELECT id FROM parts_of_speech WHERE name_en = 'verb'),
                'To reserve a ticket, a room or a service in advance.',
                'Đặt trước vé, phòng hoặc dịch vụ.')
        RETURNING id INTO did; -- nghĩa động từ
        INSERT INTO examples (definition_id, sentence_en, sentence_vi)
        VALUES (did, 'We booked a table for two.', 'Chúng tôi đã đặt một bàn cho hai người.'); -- ví dụ

        INSERT INTO word_relations (word_id, related_word, relation_type_id)
        VALUES (wid, 'volume', (SELECT id FROM relation_types WHERE name_en = 'synonym')),
               (wid, 'library', (SELECT id FROM relation_types WHERE name_en = 'related')),
               (wid, 'novel', (SELECT id FROM relation_types WHERE name_en = 'related')); -- từ liên quan

        IF student_id IS NOT NULL THEN
            INSERT INTO saved_words (user_id, word_id) VALUES (student_id, wid) ON CONFLICT DO NOTHING; -- student lưu từ này
        END IF;
    END IF;

    -- water: từ chung
    IF NOT EXISTS (SELECT 1 FROM words WHERE headword = 'water' AND created_by IS NULL) THEN
        INSERT INTO words (headword, created_by) VALUES ('water', NULL) RETURNING id INTO wid; -- thêm từ

        INSERT INTO pronunciations (word_id, ipa, region)
        VALUES (wid, '/ˈwɔːtər/', 'US'), (wid, '/ˈwɔːtə/', 'UK'); -- hai phiên âm

        INSERT INTO translations (word_id, translation)
        VALUES (wid, 'nước'), (wid, 'tưới nước'); -- hai nghĩa ngắn

        INSERT INTO definitions (word_id, pos_id, definition_en, definition_vi)
        VALUES (wid, (SELECT id FROM parts_of_speech WHERE name_en = 'noun'),
                'A clear liquid that falls as rain and fills rivers and seas.',
                'Chất lỏng trong suốt, không màu, có trong mưa, sông và biển.')
        RETURNING id INTO did; -- nghĩa danh từ
        INSERT INTO examples (definition_id, sentence_en, sentence_vi)
        VALUES (did, 'Drink more water every day.', 'Hãy uống nhiều nước hơn mỗi ngày.'); -- ví dụ

        INSERT INTO definitions (word_id, pos_id, definition_en, definition_vi)
        VALUES (wid, (SELECT id FROM parts_of_speech WHERE name_en = 'verb'),
                'To pour water on plants or soil.',
                'Tưới nước lên cây hoặc đất.')
        RETURNING id INTO did; -- nghĩa động từ
        INSERT INTO examples (definition_id, sentence_en, sentence_vi)
        VALUES (did, 'He waters the garden every morning.', 'Anh ấy tưới vườn mỗi buổi sáng.'); -- ví dụ

        INSERT INTO word_relations (word_id, related_word, relation_type_id)
        VALUES (wid, 'liquid', (SELECT id FROM relation_types WHERE name_en = 'related')),
               (wid, 'rain', (SELECT id FROM relation_types WHERE name_en = 'related')); -- từ liên quan

        IF student_id IS NOT NULL THEN
            INSERT INTO saved_words (user_id, word_id) VALUES (student_id, wid) ON CONFLICT DO NOTHING; -- student lưu từ này
        END IF;
    END IF;

    -- bridge: từ riêng của admin (mọi người đều thấy)
    IF admin_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM words WHERE headword = 'bridge' AND created_by = admin_id) THEN
        INSERT INTO words (headword, created_by) VALUES ('bridge', admin_id) RETURNING id INTO wid; -- thêm từ

        INSERT INTO pronunciations (word_id, ipa, region) VALUES (wid, '/brɪdʒ/', 'US'); -- phiên âm

        INSERT INTO translations (word_id, translation) VALUES (wid, 'cây cầu'), (wid, 'cầu'); -- hai nghĩa ngắn

        INSERT INTO definitions (word_id, pos_id, definition_en, definition_vi)
        VALUES (wid, (SELECT id FROM parts_of_speech WHERE name_en = 'noun'),
                'A structure built over a river or a road so that people can cross it.',
                'Công trình xây qua sông hoặc đường để người và xe đi qua.')
        RETURNING id INTO did; -- nghĩa danh từ
        INSERT INTO examples (definition_id, sentence_en, sentence_vi)
        VALUES (did, 'The bridge connects the two banks of the river.', 'Cây cầu nối hai bờ sông với nhau.'); -- ví dụ

        INSERT INTO word_relations (word_id, related_word, relation_type_id)
        VALUES (wid, 'river', (SELECT id FROM relation_types WHERE name_en = 'related')); -- từ liên quan

        INSERT INTO saved_words (user_id, word_id) VALUES (admin_id, wid) ON CONFLICT DO NOTHING; -- admin lưu từ này
    END IF;
END $$;

-- lịch sử tra mẫu cho biểu đồ 7 ngày của dashboard, chỉ nạp khi bảng còn trống
-- từ không có trong bảng words được ghi là lượt tra không tìm thấy (word_id NULL)
INSERT INTO search_history (user_id, keyword, word_id, searched_at)
SELECT (SELECT u.id FROM "user" u WHERE u.email = v.who), -- người tra, NULL là khách
       v.kw, -- từ đã gõ
       (SELECT w.id FROM words w WHERE w.headword = v.kw ORDER BY w.id LIMIT 1), -- mã từ nếu có
       CURRENT_TIMESTAMP - make_interval(days => v.d, mins => v.m) -- lùi v.d ngày và v.m phút so với bây giờ
FROM (
    VALUES
        ('book', 6, 40, 'student@lexbrick.local'),
        ('water', 6, 200, NULL),
        ('technologia', 6, 300, 'admin@lexbrick.local'),
        ('bridge', 5, 90, 'admin@lexbrick.local'),
        ('book', 5, 400, NULL),
        ('cryptox', 5, 520, NULL),
        ('water', 4, 60, 'student@lexbrick.local'),
        ('asdfgh', 4, 250, 'student@lexbrick.local'),
        ('book', 4, 500, 'admin@lexbrick.local'),
        ('bridge', 3, 30, 'student@lexbrick.local'),
        ('water', 3, 180, NULL),
        ('devv', 3, 330, 'student@lexbrick.local'),
        ('book', 2, 45, 'student@lexbrick.local'),
        ('bridge', 2, 260, NULL),
        ('unknownword', 2, 410, NULL),
        ('water', 1, 20, 'admin@lexbrick.local'),
        ('book', 1, 140, 'student@lexbrick.local'),
        ('bridge', 1, 300, 'admin@lexbrick.local'),
        ('cryptox', 1, 420, 'student@lexbrick.local'),
        ('water', 0, 10, 'student@lexbrick.local'),
        ('book', 0, 35, 'admin@lexbrick.local'),
        ('bridge', 0, 50, 'student@lexbrick.local'),
        ('devv', 0, 70, NULL),
        ('water', 0, 95, 'admin@lexbrick.local')
) AS v (kw, d, m, who)
WHERE NOT EXISTS (SELECT 1 FROM search_history); -- bảng còn trống mới nạp
`;

// Danh sách hai tài khoản mặc định dùng để kiểm thử nhanh sau khi chạy /seed (nên đổi mật khẩu nếu đưa lên môi trường thật)
export const sampleAccounts = [
  { name: "Admin", email: "admin@lexbrick.local", password: "admin123", role: "admin" }, // Tài khoản quản trị viên
  { name: "Student", email: "student@lexbrick.local", password: "student123", role: "user" }, // Tài khoản người dùng thường
];
